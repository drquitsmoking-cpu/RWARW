import { NextRequest, NextResponse } from 'next/server';

const WOOVI_API_URL = 'https://api.woovi.com/api/v1/charge';
const WOOVI_TOKEN = 'Q2xpZW50X0lkX2RmYWNiMTJiLTBkNjctNGI1OC04ZTlhLWViOTUzNTFhZTk0NjpDbGllbnRfU2VjcmV0XysxQzIyRjg0SU54VXVDZkp6dHFZcTlwU1VNUFNoY0tlQllXeW05QXZLSjQ9';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { value, customerName, customerEmail, customerPhone } = body;

    // Gerar um correlationID único
    const correlationID = `checkout-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    // Criar cobrança na Woovi
    const response = await fetch(WOOVI_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': WOOVI_TOKEN,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        value: Math.round(value * 100), // Converter para centavos
        correlationID,
        comment: `Pedido de ${customerName}`,
        customer: {
          name: customerName,
          email: customerEmail,
          phone: customerPhone,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Erro ao criar cobrança na Woovi:', errorData);
      return NextResponse.json(
        { error: 'Erro ao criar cobrança PIX' },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      charge: {
        correlationID: data.correlationID,
        brCode: data.brCode,
        qrCodeImage: data.charge.qrCodeImage,
        paymentLinkUrl: data.charge.paymentLinkUrl,
        transactionID: data.charge.transactionID,
        value: value,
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
