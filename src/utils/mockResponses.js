export const MOCK_HOSPITALS = [
  { id: 'h1', name: 'City General Hospital', distance: '1.2 km', address: '145 Main St', eta: '4 min' },
  { id: 'h2', name: 'Northside Medical Center', distance: '2.8 km', address: '89 North Ave', eta: '8 min' },
  { id: 'h3', name: 'St. Mary\'s Hospital', distance: '3.5 km', address: '22 Church Road', eta: '10 min' },
  { id: 'h4', name: 'Sunrise Emergency Care', distance: '4.1 km', address: '300 Sunrise Blvd', eta: '13 min' },
]

const RESPONSES = [
  {
    keywords: ['dosage', 'dose', 'how much', 'quantity'],
    reply: `**Dosage Information**\n\nDosage varies by medication, weight, age, and medical condition. Always follow your prescribing doctor's instructions.\n\n⚠️ *Never self-adjust dosage without consulting your physician. Overdose can cause serious harm.*\n\nIf you're unsure about a specific medication, I can help you find general guidelines — but your doctor has the final word.`,
  },
  {
    keywords: ['side effect', 'side effects', 'reaction', 'adverse'],
    reply: `**Possible Side Effects**\n\nCommon medication side effects can include:\n• Nausea or upset stomach\n• Dizziness or lightheadedness\n• Fatigue or drowsiness\n• Headaches\n\nSerious reactions (seek emergency care immediately):\n• Difficulty breathing\n• Severe rash or swelling\n• Chest pain\n\n📋 Always read your medication leaflet and report unusual symptoms to your doctor promptly.`,
  },
  {
    keywords: ['missed', 'forget', 'forgot', 'skip'],
    reply: `**Missed a Dose?**\n\nGeneral guidance:\n• If it's close to the time of your next dose — skip the missed one\n• Never double up to compensate\n• Set a reminder to prevent future misses\n\n⚠️ *For critical medications (blood thinners, insulin, heart medications), contact your doctor immediately if a dose is missed.*`,
  },
  {
    keywords: ['interaction', 'combine', 'together', 'mix', 'alcohol'],
    reply: `**Drug Interactions**\n\nCombining medications — or mixing them with food, alcohol, or supplements — can reduce effectiveness or cause harm.\n\nCommon interaction types:\n• **Drug–Drug**: One medication weakens or amplifies another\n• **Drug–Food**: Grapefruit, dairy, and certain foods can interfere\n• **Drug–Alcohol**: Most medications should not be taken with alcohol\n\n🔍 Always inform your doctor and pharmacist of *all* substances you're currently taking.`,
  },
  {
    keywords: ['store', 'storage', 'keep', 'temperature', 'refrigerate'],
    reply: `**Medication Storage**\n\nProper storage preserves medication potency:\n• Most medications: cool, dry place (59–77°F / 15–25°C)\n• Some (insulin, certain antibiotics): refrigerate but never freeze\n• Keep away from direct sunlight and humidity\n• Bathroom medicine cabinets are often too humid — a drawer or bedside table is better\n\n🗑️ Dispose of expired medications safely — many pharmacies offer take-back programs.`,
  },
  {
    keywords: ['blood pressure', 'hypertension', 'bp'],
    reply: `**Hypertension & Blood Pressure Medications**\n\nCommon classes include: ACE inhibitors (e.g., Lisinopril), Beta-blockers, Calcium channel blockers, Diuretics.\n\nLifestyle factors that support BP control:\n• Low-sodium diet\n• Regular aerobic exercise (30 min/day)\n• Limiting alcohol\n• Stress management\n\n📊 Target BP for most adults: below 130/80 mmHg. Your doctor may set a personalized target.`,
  },
  {
    keywords: ['diabetes', 'blood sugar', 'metformin', 'insulin', 'glucose'],
    reply: `**Diabetes Management**\n\nMetformin is typically the first-line medication for Type 2 Diabetes. It works by reducing glucose production in the liver.\n\nMonitoring tips:\n• Check fasting blood glucose regularly\n• Track HbA1c every 3–6 months\n• Maintain consistent meal times\n\n🍎 Diet, exercise, and medication together are more effective than any one alone. Your endocrinologist can help tune your plan.`,
  },
  {
    keywords: ['emergency', 'urgent', 'help', 'critical'],
    reply: `🚨 **This sounds urgent.**\n\nIf you or someone nearby is experiencing a medical emergency:\n• **Call emergency services immediately (911 / 112 / 999)**\n• Use the **SOS button** in the top right to alert your emergency contacts\n• Use the **Ambulance Dispatch** feature to request emergency transport\n\n*MediCompanion is not a substitute for emergency medical care.*`,
  },
  {
    keywords: ['pain', 'painkiller', 'ibuprofen', 'paracetamol', 'acetaminophen'],
    reply: `**Pain Management**\n\n**OTC options:**\n• Paracetamol/Acetaminophen: Effective for mild–moderate pain and fever. Max 4g/day.\n• Ibuprofen (NSAID): Anti-inflammatory, good for muscle/joint pain. Take with food.\n\n**When to seek help:**\n• Pain rated 8+/10\n• Pain persisting beyond a week\n• Pain with fever, nausea, or other symptoms\n\n⚠️ Long-term use of painkillers without supervision can damage kidneys, liver, or stomach lining.`,
  },
]

const DEFAULT_RESPONSE = `I understand your concern. While I can provide general health information, I'm not a substitute for professional medical advice.\n\n**What I can help with:**\n• Medication dosage guidelines\n• Side effect awareness\n• Drug interaction basics\n• Appointment reminders\n• Prescription reading\n\nTry asking about: *dosage, side effects, missed doses, storage, blood pressure, diabetes, or pain management.*\n\n🩺 For personal medical advice, always consult your healthcare provider.`

export function getMockBotResponse(message) {
  const lower = message.toLowerCase()
  for (const entry of RESPONSES) {
    if (entry.keywords.some(k => lower.includes(k))) {
      return entry.reply
    }
  }
  return DEFAULT_RESPONSE
}

export const BOT_GREETINGS = [
  "Hello! I'm MediBot, your health assistant. Ask me about medications, side effects, dosage — or upload a prescription image for analysis.",
  "Hi there! I'm here to help with medication questions, drug interactions, and general health guidance. What's on your mind today?",
]

export const IMAGE_ANALYSIS_STEPS = [
  'Detecting prescription format...',
  'Scanning medication names...',
  'Cross-referencing drug database...',
  'Checking for interaction flags...',
  'Analysis complete.',
]

export const IMAGE_ANALYSIS_RESULT = `**Prescription Analysis Complete**\n\n📋 **Detected Medications:**\n• Metformin 500mg — Twice daily (with meals)\n• Lisinopril 10mg — Once daily (morning)\n\n⚠️ **Interaction Note:** No major interactions detected between these two medications.\n\n✅ **Schedule Suggestion:**\n• Morning (8:00 AM): Metformin 500mg + Lisinopril 10mg\n• Evening (8:00 PM): Metformin 500mg\n\n*Disclaimer: This is a simulated analysis for prototype purposes. Always verify with your pharmacist.*`
