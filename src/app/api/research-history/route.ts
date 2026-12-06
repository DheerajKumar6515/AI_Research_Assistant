import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET: Logged-in user ki research history fetch karna
export async function GET() {
  try {
    const supabase = await createClient();

    const {  
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

   
    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login first." },
        { status: 401 },
      );
    }

    const { data, error } = await supabase
      .from("research_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("Fetch Research History Error:", error);
      return NextResponse.json(
        { success: false, message: "Unable to fetch research history." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Research History GET Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}

// POST: Successful research result ko database mein save karna
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login first." },
        { status: 401 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 },
      );
    }

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid research data." },
        { status: 400 },
      );
    }

    const { query, answer, sources, searchQueries } = body as {
      query?: unknown;
      answer?: unknown;
      sources?: unknown;
      searchQueries?: unknown;
    };

    if (
      typeof query !== "string" ||
      !query.trim() ||
      query.length > 2000
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid research query." },
        { status: 400 },
      );
    }

    if (typeof answer !== "string" || !answer.trim()) {
      return NextResponse.json(
        { success: false, message: "Research answer is required." },
        { status: 400 },
      );
    }

    if (
      !Array.isArray(sources) ||
      !Array.isArray(searchQueries)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid research sources or queries." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("research_history")
      .insert({
        user_id: user.id,
        query: query.trim(),
        answer,
        sources,
        search_queries: searchQueries,
      })
      .select()
      .single();

    if (error) {
      console.error("Save Research History Error:", error);

      return NextResponse.json(
        { success: false, message: "Unable to save research history." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Research saved successfully.",
        data,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Research History POST Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}

// DELETE: Selected research history delete karna
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login first." },
        { status: 401 },
      );
    }

    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Research history ID is required." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("research_history")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Delete Research History Error:", error);

      return NextResponse.json(
        { success: false, message: "Unable to delete research history." },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { success: false, message: "Research history not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Research history deleted successfully.",
    });
  } catch (error) {
    console.error("Research History DELETE Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}
