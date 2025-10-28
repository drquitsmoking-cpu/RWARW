import { NextRequest, NextResponse } from 'next/server';

const WOOVI_TOKEN = 'Q2xpZW50X0lkX2RmYWNiMTJiLTBkNjctNGI1OC04ZTlhLWViOTUzNTFhZTk0NjpDbGllbnRfU2VjcmV0XysxQzIyRjg0SU54VXVDZkp6dHFZcTlwU1VNUFNoY0tlQllXeW05QXZLSjQ9';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const transactionID = searchParams.get('transactionID');

    if (!transactionID) {
      return NextResponse.json(
        { error: 'transactionID é obrigatório' },
        { status: 400 }
      );
    }

    // Consultar status da transação na Woovi
    const response = await fetch(
      `https://api.woovi.com/api/v1/charge/${transactionID}`,
      {
        method: 'GET',
        headers: {
          'Authorization': WOOVI_TOKEN,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Erro ao consultar status na Woovi:', errorData);
      return NextResponse.json(
        { error: 'Erro ao consultar status do pagamento' },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      status: data.charge.status, // ACTIVE, COMPLETED, EXPIRED
      charge: data.charge,
    });
  } catch (error) {
    console.error('Erro ao processar requisição:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
