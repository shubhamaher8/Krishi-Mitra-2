import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { crop, district } = body

    if (!crop || !district) {
      return NextResponse.json(
        { success: false, error: "Crop and district are required" },
        { status: 400 }
      )
    }

    const prompt = `You are an expert agricultural economist specializing in Indian crop markets. Based on the following information, provide a price prediction analysis in **Markdown format**:

Crop: ${crop}
District: ${district}

Provide the analysis in this specific format, using bold labels and bullet points for key factors:
**🌱 KrishiMitra 2.0: Price Predictions**
**💰 Current Price**: ₹[exact_number] per Quintal
**📊 Predicted Price**: ₹[exact_number] per Quintal (over the next 2 months)
**✅ Market Confidence**: [percentage]%
**🔑 Key Factors**:
• [factor 1]
• [factor 2]
• [factor 3]
• [factor 4]

IMPORTANT: Use exact numbers without commas or ranges for prices. For example:
- Use "₹2500 per Quintal" not "₹2,500 per Quintal" or "₹2000-3000 per Quintal"
- Use "₹1800 per Quintal" not "₹1,800 per Quintal"

Example format:
**🌱 KrishiMitra 2.0: Price Predictions**
**💰 Current Price**: ₹2927 per Quintal
**📊 Predicted Price**: ₹4500 per Quintal (over the next 2 months)
**✅ Market Confidence**: 85%
**🔑 Key Factors**:
• 🌾 Damaged crops due to climate change creating short supply
• 🛒 Demand from local markets and hotels
• 🏛️ Government support for price increase with msp
• 📊 Prevailing wholesale market prices

Keep the response easy to read, suitable for immediate farming decisions. Format everything in Markdown. Ensure prices are exact numbers for accurate chart generation.`

    const cohereResponse = await fetch('https://api.cohere.com/v2/chat', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.COHERE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "command-a-plus-05-2026",
        messages: [
          { role: "user", content: prompt }
        ],
        thinking: { type: "disabled" },
        max_tokens: 7200,
        temperature: 0.6,
      })
    })

    if (!cohereResponse.ok) {
      const errorData = await cohereResponse.text()
      console.error('Cohere API error:', errorData)
      return NextResponse.json(
        { success: false, error: "Failed to get price predictions" },
        { status: 500 }
      )
    }

    const data = await cohereResponse.json()
    const pricePredictions = data.message?.content?.[0]?.text || "No predictions available"

    return NextResponse.json({
      success: true,
      data: {
        pricePredictions,
        crop,
        district,
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    console.error('Price predictions error:', error)
    return NextResponse.json(
      { success: false, error: "Failed to get price predictions" },
      { status: 500 }
    )
  }
}
