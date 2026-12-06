import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET: Logged-in user ke saved results fetch karna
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
      .from("saved_results")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("Fetch Saved Results Error:", error);

      return NextResponse.json(
        { success: false, message: "Unable to fetch saved results." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Saved Results GET Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}

// POST: Research result ko bookmark karna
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

    // Check whether this research is already saved.
    const { data: existingResult, error: existingError } = await supabase
      .from("saved_results")
      .select("id")
      .eq("user_id", user.id)
      .eq("query", query.trim())
      .maybeSingle();

    if (existingError) {
      console.error("Check Existing Saved Result Error:", existingError);

      return NextResponse.json(
        { success: false, message: "Unable to check saved results." },
        { status: 500 },
      );
    }

    if (existingResult) {
      return NextResponse.json(
        {
          success: false,
          message: "This research is already saved.",
          data: existingResult,
        },
        { status: 409 },
      );
    }

    const { data, error } = await supabase
      .from("saved_results")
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
      console.error("Save Result Error:", error);

      return NextResponse.json(
        { success: false, message: "Unable to save research result." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Research result saved successfully.",
        data,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Saved Results POST Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}

// DELETE: Selected saved result remove karna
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
        { success: false, message: "Saved result ID is required." },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("saved_results")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Delete Saved Result Error:", error);

      return NextResponse.json(
        { success: false, message: "Unable to delete saved result." },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { success: false, message: "Saved result not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Saved result removed successfully.",
    });
  } catch (error) {
    console.error("Saved Results DELETE Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}
