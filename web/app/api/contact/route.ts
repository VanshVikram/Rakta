import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, hospital, district, email, phone, message } = body;

    const data = await resend.emails.send({
      from: "Rakta System <onboarding@resend.dev>",
      to: ["pilot@rakta.in"],
      subject: `New Pilot Request: ${hospital} (${district})`,
      html: `
        <h2>New Pilot Request</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Hospital:</strong> ${hospital}</p>
        <p><strong>District:</strong> ${district}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <h3>Message:</h3>
        <p>${message}</p>
      `,
    });

    if (data.error) {
      return NextResponse.json({ success: false, error: data.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
