import { NextRequest, NextResponse } from "next/server";

// Values copied from data-pipeline/train_model.py output.
// predicted_wet_bulb = INTERCEPT + SLOPE * shade_coverage_pct
const SLOPE = -0.00238;
const INTERCEPT = 24.42883;

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const shadeParam = searchParams.get("shade");

  if (shadeParam === null) {
    return NextResponse.json(
      { error: "Missing 'shade' query parameter (0-100)" },
      { status: 400 }
    );
  }

  const shadePct = Number(shadeParam);

  if (Number.isNaN(shadePct) || shadePct < 0 || shadePct > 100) {
    return NextResponse.json(
      { error: "'shade' must be a number between 0 and 100" },
      { status: 400 }
    );
  }

  const predictedWetBulb = INTERCEPT + SLOPE * shadePct;

  return NextResponse.json({
    shade_coverage_pct: shadePct,
    predicted_wet_bulb_temperature_c: Number(predictedWetBulb.toFixed(2)),
  });
}