import { NextRequest, NextResponse } from 'next/server';

const PLANETPAG_API_URL = 'https://dash.planetpag.com.br/api/wallet/deposit/payment';
const PLANETPAG_TOKEN = 'ct_bussola_c148414f-1d32-4b8b-9e13-fa2d0bb12fdb';
const PLANETPAG_SECRET = 'cs_bussola_b5ed9294-b97c-4301-b727-70d52a6596f8';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { value, customerName, customerEmail, customerPhone, customerDocument } = body;

    // Criar cobrança na PlanetPag
    const response = await fetch(PLANETPAG_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        token: PLANETPAG_TOKEN,
        secret: PLANETPAG_SECRET,
        amount: value,
        debtor_name: customerName,
        email: customerEmail,
        debtor_document_number: customerDocument?.replace(/\D/g, '') || '00000000000',
        phone: customerPhone?.replace(/\D/g, '') || '11900000000',
        method_pay: 'pix',
        postback: `${request.nextUrl.origin}/api/planetpag-webhook`,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Erro ao criar cobrança na PlanetPag:', errorData);
      return NextResponse.json(
        { error: 'Erro ao criar cobrança PIX' },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      charge: {
        transactionID: data.idTransaction,
        brCode: data.qrcode,
        qrCodeImage: data.qr_code_image_url,
        value: value,
        provider: 'planetpag',
      },
    });
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
