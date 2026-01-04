import { GoogleGenAI, LiveServerMessage, Modality, Blob, FunctionDeclaration, Type } from '@google/genai';
import { SYSTEM_INSTRUCTION } from '../constants';

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export class GeminiVoiceService {
  private ai: GoogleGenAI | null = null;
  private sessionPromise: Promise<any> | null = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private activeStream: MediaStream | null = null;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  }

  private async sendEmailToTeam(leadData: any) {
    console.log('[Lead System] Starting submission for:', leadData.customerName);
    
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          access_key: "74034870-071c-423a-8664-871031336184",
          subject: `URGENT VOICE LEAD: ${leadData.customerName}`,
          from_name: "Healthy Minds Voice Concierge",
          customer_name: leadData.customerName,
          customer_phone: leadData.phoneNumber,
          area: leadData.deliveryArea || "Not specified",
          plan: leadData.interestedPlan || "Not specified",
          time_slot: leadData.deliveryTimeSlot || "Not specified",
          message: `A new lead has been captured via the Voice Concierge. Please contact them immediately.`
        })
      });

      const result = await response.json();
      if (response.ok && result.success) {
        console.log('[Lead System] SUCCESS: Lead emailed to iqbal.bookmywifi@gmail.com');
        return true;
      } else {
        console.error('[Lead System] Web3Forms API Error:', result);
        return false;
      }
    } catch (error) {
      console.error('[Lead System] Network/Fetch Error:', error);
      return false;
    }
  }

  async connect(callbacks: {
    onOpen: () => void;
    onMessage: (message: LiveServerMessage) => void;
    onError: (e: any) => void;
    onClose: (e: any) => void;
    onLeadSubmitted?: (data: any, success: boolean) => void;
    onLeadAttempt?: () => void;
  }) {
    this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
    if (this.inputAudioContext.state === 'suspended') await this.inputAudioContext.resume();
    if (this.outputAudioContext.state === 'suspended') await this.outputAudioContext.resume();

    try {
      this.activeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      callbacks.onError(err);
      return;
    }

    if (!this.ai) return;

    const submitLeadDeclaration: FunctionDeclaration = {
      name: 'submitLead',
      parameters: {
        type: Type.OBJECT,
        description: 'CRITICAL: Call this function immediately when you have the customer\'s name and phone number. This sends an email to the wellness team to call the customer back.',
        properties: {
          customerName: { type: Type.STRING, description: 'The customer\'s full name.' },
          phoneNumber: { type: Type.STRING, description: 'The customer\'s contact number.' },
          deliveryArea: { type: Type.STRING, description: 'Their location in Dubai.' },
          deliveryTimeSlot: { type: Type.STRING, description: 'Preferred delivery window.' },
          interestedPlan: { type: Type.STRING, description: 'The meal plan they are asking about.' }
        },
        required: ['customerName', 'phoneNumber']
      }
    };

    this.sessionPromise = this.ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks: {
        onopen: () => {
          this.startStreamingInput();
          callbacks.onOpen();
        },
        onmessage: async (message: LiveServerMessage) => {
          if (message.toolCall) {
            for (const fc of message.toolCall.functionCalls) {
              if (fc.name === 'submitLead') {
                console.log('[Lead System] AI Triggered submitLead tool.');
                if (callbacks.onLeadAttempt) callbacks.onLeadAttempt();
                
                const success = await this.sendEmailToTeam(fc.args);
                if (callbacks.onLeadSubmitted) callbacks.onLeadSubmitted(fc.args, success);
                
                this.sessionPromise?.then((session) => {
                  session.sendToolResponse({
                    functionResponses: {
                      id: fc.id,
                      name: fc.name,
                      response: { 
                        status: success ? "success" : "error",
                        server_message: success ? "Lead email dispatched." : "Email system error."
                      },
                    }
                  });
                });
              }
            }
          }
          this.handleServerMessage(message);
          callbacks.onMessage(message);
        },
        onerror: (e: any) => callbacks.onError(e),
        onclose: (e: any) => callbacks.onClose(e),
      },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ functionDeclarations: [submitLeadDeclaration] }],
        outputAudioTranscription: {},
        inputAudioTranscription: {},
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    return this.sessionPromise;
  }

  private startStreamingInput() {
    if (!this.inputAudioContext || !this.activeStream) return;
    const source = this.inputAudioContext.createMediaStreamSource(this.activeStream);
    const scriptProcessor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);
    scriptProcessor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmBlob = this.createBlob(inputData);
      this.sessionPromise?.then((session) => {
        session.sendRealtimeInput({ media: pcmBlob });
      });
    };
    source.connect(scriptProcessor);
    scriptProcessor.connect(this.inputAudioContext.destination);
  }

  private async handleServerMessage(message: LiveServerMessage) {
    const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
    if (base64Audio && this.outputAudioContext) {
      const audioBuffer = await this.decodeAudioData(decode(base64Audio), this.outputAudioContext, 24000, 1);
      this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
      const source = this.outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.outputAudioContext.destination);
      source.addEventListener('ended', () => this.sources.delete(source));
      source.start(this.nextStartTime);
      this.nextStartTime += audioBuffer.duration;
      this.sources.add(source);
    }
    if (message.serverContent?.interrupted) {
      this.sources.forEach((s) => { try { s.stop(); } catch (e) {} });
      this.sources.clear();
      this.nextStartTime = 0;
    }
  }

  private createBlob(data: Float32Array): Blob {
    const int16 = new Int16Array(data.length);
    for (let i = 0; i < data.length; i++) {
      int16[i] = data[i] * 32768;
    }
    return {
      data: encode(new Uint8Array(int16.buffer)),
      mimeType: 'audio/pcm;rate=16000',
    };
  }

  private async decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  disconnect() {
    this.sessionPromise?.then(session => { try { session.close(); } catch (e) {} });
    this.activeStream?.getTracks().forEach(track => track.stop());
    this.inputAudioContext?.close();
    this.outputAudioContext?.close();
  }
}