import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { GoogleGenerativeAI, SchemaType } from "https://esm.sh/@google/generative-ai@0.21.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { ticketDescription, potentialMatches } = await req.json();
    console.log("Found: match-items input - ticketDescription:", ticketDescription);
    console.log("Found: match-items input - potentialMatches count:", potentialMatches?.length);
    console.log("Found: match-items input - potentialMatches sample:", JSON.stringify(potentialMatches?.slice(0, 2)));

    const apiKey = Deno.env.get("GEMINI_API_KEY");

    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }

    if (!potentialMatches || potentialMatches.length === 0) {
      return new Response(JSON.stringify({ matchingIds: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Using stable ESM import for Deno compatibility
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-3.6-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: SchemaType.OBJECT,
          properties: {
            matchingIds: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.NUMBER },
              description: "List of IDs of matching items",
            },
          },
          required: ["matchingIds"],
        },
      }
    });

    const prompt = `
      You are an expert at matching lost items with found items. 
      
      User's Lost Item Description: "${ticketDescription}"
      
      Potential Found Items:
      ${potentialMatches.map((item: any) => `ID ${item.id}: ${item.description}`).join('\n')}
      
      Task:
        Compare the lost item description against each found item. Return only found items that could plausibly be the SAME PHYSICAL OBJECT the person lost.
          
        Step 1: Identify the object type.
        For the lost item and each found item, determine the core object type (the noun), ignoring brand, color, and size. Treat synonyms and brand-name/generic pairs as the same type (e.g. "Pencil" = "Stylus" = "Apple Pencil", "Smartphone" = "iPhone", "Water bottle" = "Hydroflask", "Laptop" = "MacBook", "Earbuds" = "AirPods").
          
        Step 2: Require a type match.
        Only continue if the object types are the same or clearly interchangeable. If the types differ, EXCLUDE the item. This is absolute, regardless of shared brand, color, material, or location.

        - Different products from the same brand are different types (Apple Pencil ≠ AirPods ≠ Apple Watch ≠ iPhone).
        - Accessories are NOT the thing they accompany (phone case ≠ phone, laptop sleeve ≠ laptop, keychain ≠ keys).

        EXCEPTION: Containers and wrappers count as their contents.
        If a found item is a wrapper, case, or container that holds an item (a sandwich in a wrapper, AirPods in a charging case, headphones in a headphone case), treat it as that contained item. This applies when the description says the item is inside, or when the container is a carry/storage/charging case or wrapper made for that specific item, since it is how that item is normally carried and lost. The same applies in reverse: a lost "AirPods case" matches found AirPods or earbuds.
        The container is matched only as the item it holds. It does not match other items it merely resembles, and an accessory that stays attached to an item while it is in use (phone case, screen protector, laptop skin) is NOT the item.

          
        Step 3: Be lenient on details ONLY for items that passed Step 2.
        Do NOT exclude a type-matched item because of differences in color, size, condition, wording, or minor features. Descriptions are written by different people from memory, so they often disagree on details. Only exclude a type-matched item if a detail directly and clearly contradicts the lost item in a way that can't be a mistake (e.g. a "left-handed baseball glove" vs. a "child's pink mitten with a bunny logo" is too different; "black" vs. "dark gray" is not).
          
        Step 4: If the lost description is vague (e.g. "my bag", "something electronic"), include items whose type fits within that vague category, but never items outside it.
          
        Examples:
        - Lost: "Apple Pencil" / Found: "Stylus for iPad", "white Apple pencil" -> MATCH
        - Lost: "Apple Pencil" / Found: "AirPods Pro", "Apple Watch", "iPhone 13" -> NO MATCH (same brand, different object)
        - Lost: "blue Hydroflask" / Found: "green water bottle", "silver Nalgene" -> MATCH (type matches, color differs)
        - Lost: "blue Hydroflask" / Found: "blue backpack", "blue umbrella" -> NO MATCH (same color, different object)
        - Lost: "black iPhone" / Found: "iPhone in clear case", "Samsung phone" -> MATCH
        - Lost: "black iPhone" / Found: "black phone charger", "black wallet" -> NO MATCH
          
        When uncertain about a DETAIL, include the item. When uncertain about the OBJECT TYPE, exclude it.
          
        Return a JSON object: {"matchingIds": [...]}
    `;

    console.log("Found: Calling Gemini 3.8 Flash for semantic matching...");
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log("Found: Gemini raw text response:", text);
    
    let data;
    try {
      // Clean up the text in case it has markdown blocks
      let cleanText = text;
      if (text.includes("```")) {
        const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (match) cleanText = match[1];
      }
      data = JSON.parse(cleanText || "{}");
    } catch (parseError) {
      console.error("Found: Failed to parse Gemini response. Text:", text);
      data = { matchingIds: [] };
    }

    console.log("Found: Final matching IDs to return:", JSON.stringify(data.matchingIds || []));

    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    console.error("Error in match-items function:", error);
    return new Response(JSON.stringify({ error: error.message || String(error) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});