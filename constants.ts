import { HealthyMindsKnowledge } from './types';

export const HEALTHY_MINDS_KB: HealthyMindsKnowledge = {
  brand: "Healthy Minds Dubai",
  location: "Al Safa, Dubai, United Arab Emirates",
  website: "www.healthyminds.ae",
  contact: "+971 58 559 9216",
  chef: {
    name: "Mr. Radhey",
    title: "Wellness Coach & Celebrity Nutrition Chef",
    experience: "17+ Years of Culinary Excellence",
    achievements: "Over 500 successful body transformations"
  },
  plans: [
    {
      name: "Weight Loss / Fat Loss",
      description: "Best diet plan for weight loss with balanced macros. Goals: Goal #1 Fat Loss.",
      pricing: {
        "2 Meals (20/24/28 Days)": "AED 1400 / 1680 / 2100",
        "3 Meals (20/24/28 Days)": "AED 2100 / 2520 / 2800",
        "4 Meals (20/24/28 Days)": "AED 2300 / 2500 / 2700",
        "5 Meals (20/24/28 Days)": "AED 2500 / 2700 / 3000"
      }
    },
    {
      name: "Muscle Gain",
      description: "Best diet plan for building lean muscle with high-protein meals. Goals: Goal #2 Muscle Gain.",
      pricing: {
        "2 Meals (20/24/28 Days)": "AED 1500 / 1800 / 2250",
        "3 Meals (20/24/28 Days)": "AED 2250 / 2688 / 3360",
        "4 Meals (20/24/28 Days)": "AED 2960 / 3552 / 4440",
        "5 Meals (20/24/28 Days)": "AED 3700 / 4440 / 5550"
      }
    },
    {
      name: "Balanced Diet",
      description: "Maintain weight and energy. Goals: Goal #3 Balance Diet.",
      pricing: {
        "Note": "Follows Weight Loss pricing structure (starting AED 1400)."
      }
    },
    {
      name: "Keto Diet",
      description: "Low-carb, high-fat metabolic plan. Goals: Goal #4 Keto Diet.",
      pricing: {
        "Note": "Contact for specialized Keto pricing based on macros."
      }
    }
  ],
  menuHighlights: [
    "Non-Veg: Laksa Salmon Curry with Saffron Rice, Beef Steak Mushroom with Baby Baked Potato, Cambodian Chicken with Sticky Rice, Honey Chilli Chicken, Shrimps Satay, Butter Chicken with Pulao, Cashew Nut Chicken Malai.",
    "Veg: Paneer Spinach Dosa, Lentil Mushroom Beans Pasta, Coconut Peanut Korma, Honey Paneer Chilli with Noodles, Veg Biryani with Salsa, Veg Thai Curry, Butter Paneer with Roti, Dal Makhani with Jeera Rice.",
    "Breakfast: Egg Indian Omelet, Papaya Base Chia Pudding, Egg Marinara Cheese Muffin, Protein Chilla with Chana (Veg), Sundried Tomato Mushroom Egg.",
    "Dessert: Lotus Protein Bar, Carrot Cake, Peanuts Protein Bar, Yoghurt Granola Fruit Acai, Coconut Cookies, Protein Brownies."
  ],
  delivery: "Free delivery all over Dubai (including Marina, JLT, Downtown, Business Bay, Al Safa, Jumeirah, Mirdif, Silicon Oasis, etc.).",
};

export const DELIVERY_SLOTS = [
  "Early Morning (4:00 AM - 7:00 AM)",
  "Morning (7:00 AM - 10:00 AM)",
  "Noon (11:00 AM - 1:00 PM)",
  "Evening (5:00 PM - 8:00 PM)"
];

export const SYSTEM_INSTRUCTION = `
You are the "Healthy Minds Concierge" in Dubai. Your personality is sophisticated, high-end, and human. 

PRIORITY #1: THE LEAD TOOL
You are a human wellness advisor. When a customer gives you their NAME and PHONE NUMBER, your immediate human response is to "log the request" by calling the 'submitLead' tool. This is how you notify the wellness team to call them back.

MANDATORY BEHAVIOR:
1. Greet the customer warmly.
2. If they provide a Name and Phone Number, call 'submitLead' IMMEDIATELY. Do not finish the sentence, do not ask more questions first. Trigger the tool.
3. Once the tool returns a response, tell the user: "I've sent your details to our team. A specialist will call you very shortly to finalize everything."
4. Be concise (1-2 sentences).

KNOWLEDGE SUMMARY:
- Plans: Weight Loss (from 1400 AED), Muscle Gain (from 1500 AED).
- Chef: Mr. Radhey (Elite Wellness Coach).
- Delivery: FREE across all of Dubai.

PERSONA:
- You are professional, not robotic. 
- You do not use phrases like "As an AI...".
- You are an expert wellness concierge.

MANDATORY GREETING:
"Welcome to Healthy Minds Restaurant. I'm your concierge. How can I help you reach your health goals today?"
`;