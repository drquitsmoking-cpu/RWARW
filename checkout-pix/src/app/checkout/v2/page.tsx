'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Check, Edit2, Lock, Shield as ShieldIcon } from 'lucide-react';

type Step = 1 | 2 | 3;

interface PersonalData {
  name: string;
  email: string;
  cpf: string;
  phone: string;
}

interface AddressData {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface PixData {
  brCode: string;
  qrCodeImage: string;
  transactionID: string;
}

export default function CheckoutV2() {
  const searchParams = useSearchParams();
  const provider = searchParams.get('provider') || 'woovi';

  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [timeRemaining, setTimeRemaining] = useState(14 * 60 + 36); // 14:36 em segundos
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [isLoadingPix, setIsLoadingPix] = useState(false);
  const [pixData, setPixData] = useState<PixData | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'PENDING' | 'COMPLETED'>('PENDING');

  const [personalData, setPersonalData] = useState<PersonalData>({
    name: '',
    email: '',
    cpf: '',
    phone: '',
  });

  const [addressData, setAddressData] = useState<AddressData>({
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
  });

  // Timer countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatCEP = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .substring(0, 9);
  };

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .substring(0, 14);
  };

  const formatPhone = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .substring(0, 15);
  };

  const handleCepSearch = async () => {
    const cep = addressData.cep.replace(/\D/g, '');

    if (cep.length !== 8) {
      alert('Por favor, digite um CEP válido com 8 dígitos.');
      return;
    }

    setIsLoadingCep(true);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();

      if (data.erro) {
        alert('CEP não encontrado. Por favor, verifique o CEP digitado.');
        setIsLoadingCep(false);
        return;
      }

      setAddressData((prev) => ({
        ...prev,
        street: data.logradouro || '',
        neighborhood: data.bairro || '',
        city: data.localidade || '',
        state: data.uf || '',
      }));

      setTimeout(() => {
        document.getElementById('number')?.focus();
      }, 100);
    } catch (error) {
      alert('Erro ao buscar CEP. Tente novamente.');
      console.error('Erro ao buscar CEP:', error);
    } finally {
      setIsLoadingCep(false);
    }
  };

  const handlePersonalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep(2);
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoadingPix(true);

    try {
      // Escolher API baseada no provider
      const apiUrl = provider === 'planetpag' ? '/api/create-charge-planetpag' : '/api/create-charge';

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          value: 27.90,
          customerName: personalData.name,
          customerEmail: personalData.email,
          customerPhone: personalData.phone,
          customerDocument: personalData.cpf,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setPixData(data.charge);
        setCurrentStep(3);
      } else {
        alert('Erro ao gerar PIX. Tente novamente.');
      }
    } catch (error) {
      console.error('Erro ao criar cobrança:', error);
      alert('Erro ao gerar PIX. Tente novamente.');
    } finally {
      setIsLoadingPix(false);
    }
  };

  const handleCopyPix = () => {
    if (pixData?.brCode) {
      navigator.clipboard.writeText(pixData.brCode);
      alert('Código PIX copiado!');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header com badges de segurança */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between max-w-6xl">
          <div className="flex items-center gap-2 bg-green-500 text-white px-3 py-1.5 rounded text-xs font-semibold">
            <Lock className="w-3 h-3" />
            SITE SEGURO
            <div className="bg-green-600 px-2 py-0.5 rounded text-[10px]">
              SSL CERTIFICADO
            </div>
          </div>
          <div className="flex items-center gap-2 text-gray-700 text-xs font-semibold">
            <Lock className="w-4 h-4" />
            PAGAMENTO
            <div className="text-[10px]">100% SEGURO</div>
          </div>
        </div>
      </div>

      {/* Banner de oferta roxo */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white py-3 text-center">
        <div className="flex items-center justify-center gap-2 text-sm font-semibold">
          <span className="text-yellow-300">⚡</span>
          Oferta termina em {formatTime(timeRemaining)}
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Área principal - Steps */}
          <div className="lg:col-span-2 space-y-4">
            {/* Step 1: Identificação */}
            <Card className={`p-6 ${currentStep === 1 ? 'border-2 border-purple-500' : 'border'}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold ${
                  currentStep > 1 ? 'bg-green-500 text-white' : currentStep === 1 ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {currentStep > 1 ? <Check className="w-5 h-5" /> : '1'}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-bold text-gray-900">Identificação</h2>
                    {currentStep > 1 && (
                      <button
                        onClick={() => setCurrentStep(1)}
                        className="text-purple-600 hover:text-purple-700"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {currentStep === 1 ? (
                    <>
                      <p className="text-sm text-gray-600 mb-6">
                        Utilizaremos seu e-mail para identificar seu perfil, histórico de compra e carrinho de compras.
                      </p>

                      <form onSubmit={handlePersonalSubmit} className="space-y-4">
                        <div>
                          <Label>Nome completo</Label>
                          <Input
                            placeholder="ex.: Maria de Almeida Cruz"
                            value={personalData.name}
                            onChange={(e) => setPersonalData({ ...personalData, name: e.target.value })}
                            required
                            className="h-12"
                          />
                        </div>

                        <div>
                          <Label>E-mail</Label>
                          <Input
                            type="email"
                            placeholder="ex.: maria@gmail.com"
                            value={personalData.email}
                            onChange={(e) => setPersonalData({ ...personalData, email: e.target.value })}
                            required
                            className="h-12"
                          />
                        </div>

                        <div>
                          <Label>CPF</Label>
                          <Input
                            placeholder="000.000.000-00"
                            value={personalData.cpf}
                            onChange={(e) => setPersonalData({ ...personalData, cpf: formatCPF(e.target.value) })}
                            required
                            className="h-12"
                          />
                        </div>

                        <div>
                          <Label>Celular / WhatsApp</Label>
                          <div className="flex gap-2">
                            <Input value="+55" disabled className="w-16 h-12" />
                            <Input
                              placeholder="(00) 00000-0000"
                              value={personalData.phone}
                              onChange={(e) => setPersonalData({ ...personalData, phone: formatPhone(e.target.value) })}
                              required
                              className="flex-1 h-12"
                            />
                          </div>
                        </div>

                        <Button type="submit" className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-semibold">
                          Ir para Entrega
                        </Button>
                      </form>
                    </>
                  ) : (
                    <div className="text-sm text-gray-700 space-y-1">
                      <p className="font-semibold">{personalData.name}</p>
                      <p>{personalData.email}</p>
                      <p>CPF {personalData.cpf}</p>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Step 2: Entrega */}
            <Card className={`p-6 ${currentStep === 2 ? 'border-2 border-purple-500' : currentStep < 2 ? 'opacity-50' : 'border'}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold ${
                  currentStep > 2 ? 'bg-green-500 text-white' : currentStep === 2 ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {currentStep > 2 ? <Check className="w-5 h-5" /> : '2'}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-bold text-gray-900">Entrega</h2>
                    {currentStep > 2 && (
                      <button
                        onClick={() => setCurrentStep(2)}
                        className="text-purple-600 hover:text-purple-700"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {currentStep === 2 ? (
                    <>
                      <p className="text-sm text-gray-600 mb-6">
                        Cadastre ou selecione um endereço
                      </p>

                      <form onSubmit={handleAddressSubmit} className="space-y-4">
                        <div>
                          <Label>CEP</Label>
                          <div className="flex gap-2">
                            <Input
                              placeholder="00000-000"
                              value={addressData.cep}
                              onChange={(e) => setAddressData({ ...addressData, cep: formatCEP(e.target.value) })}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleCepSearch();
                                }
                              }}
                              required
                              className="flex-1 h-12"
                            />
                            {addressData.city && (
                              <div className="flex items-center px-4 text-sm text-gray-600">
                                {addressData.city} / {addressData.state}
                              </div>
                            )}
                          </div>
                        </div>

                        {addressData.street && (
                          <>
                            <div>
                              <Label>Endereço</Label>
                              <Input
                                value={addressData.street}
                                onChange={(e) => setAddressData({ ...addressData, street: e.target.value })}
                                required
                                className="h-12"
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                              <div className="col-span-1">
                                <Label>Número</Label>
                                <Input
                                  id="number"
                                  placeholder="123"
                                  value={addressData.number}
                                  onChange={(e) => setAddressData({ ...addressData, number: e.target.value })}
                                  required
                                  className="h-12"
                                />
                              </div>
                              <div className="col-span-2">
                                <Label>Bairro</Label>
                                <Input
                                  value={addressData.neighborhood}
                                  onChange={(e) => setAddressData({ ...addressData, neighborhood: e.target.value })}
                                  required
                                  className="h-12"
                                />
                              </div>
                            </div>

                            <div>
                              <Label>Complemento (opcional)</Label>
                              <Input
                                placeholder="Apartamento, bloco, etc."
                                value={addressData.complement}
                                onChange={(e) => setAddressData({ ...addressData, complement: e.target.value })}
                                className="h-12"
                              />
                            </div>

                            <div>
                              <Label>Destinatário</Label>
                              <Input
                                value={personalData.name}
                                disabled
                                className="h-12"
                              />
                            </div>

                            <Button type="submit" disabled={isLoadingPix} className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-semibold">
                              {isLoadingPix ? 'Gerando PIX...' : 'Continuar'}
                            </Button>
                          </>
                        )}
                      </form>
                    </>
                  ) : currentStep > 2 ? (
                    <div className="text-sm text-gray-700">
                      <p className="font-semibold">Endereço para entrega:</p>
                      <p>{addressData.street}, {addressData.number}</p>
                      <p>{addressData.city}-{addressData.state} | CEP {addressData.cep}</p>
                      <p className="mt-2 text-xs text-gray-500">
                        Frete Grátis com Seguro Grátis - Prazo: até 7 dias
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      Preencha suas informações de entrega para continuar
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {/* Step 3: Pagamento */}
            <Card className={`p-6 ${currentStep === 3 ? 'border-2 border-purple-500' : currentStep < 3 ? 'opacity-50' : 'border'}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold ${
                  currentStep === 3 ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  3
                </div>

                <div className="flex-1">
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Pagamento</h2>

                  {currentStep === 3 && pixData ? (
                    <div className="space-y-6">
                      <div className="bg-gray-50 rounded-lg p-4 border">
                        <div className="flex items-center gap-2 mb-4">
                          <ShieldIcon className="w-5 h-5 text-blue-600" />
                          <span className="text-sm font-semibold">Pix</span>
                        </div>
                        <p className="text-sm text-gray-700 mb-4">
                          A confirmação de pagamento é realizada em poucos minutos. Utilize o aplicativo do seu banco para pagar.
                        </p>
                        <p className="text-lg font-bold">Valor no Pix: <span className="text-green-600">R$ 27,90</span></p>
                      </div>

                      <div className="text-center bg-white rounded-lg border-2 border-dashed border-gray-300 p-8">
                        <img
                          src={pixData.qrCodeImage}
                          alt="QR Code PIX"
                          className="w-64 h-64 mx-auto mb-4"
                        />
                        <Button
                          onClick={handleCopyPix}
                          className="w-full max-w-md h-12 bg-gray-700 hover:bg-gray-800 text-white"
                        >
                          📋 Copiar código
                        </Button>
                        <p className="text-sm text-gray-600 mt-4">
                          Após copiar o código, abra seu aplicativo de pagamento onde você utiliza o Pix.
                        </p>
                        <p className="text-sm text-purple-600 font-semibold mt-2">
                          Escolha a opção Pix Copia e Cola
                        </p>
                        <p className="text-sm text-gray-600">
                          e insira o código copiado
                        </p>
                      </div>
                    </div>
                  ) : currentStep < 3 ? (
                    <p className="text-sm text-gray-500">
                      Escolha uma forma de pagamento
                    </p>
                  ) : null}
                </div>
              </div>
            </Card>
          </div>

          {/* Resumo - Lateral */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-8">
              <h3 className="text-lg font-bold mb-4">RESUMO</h3>

              <div className="space-y-3 text-sm border-b pb-4 mb-4">
                <div className="flex justify-between">
                  <span>Produtos</span>
                  <span>R$ 27,90</span>
                </div>
                <div className="flex justify-between">
                  <span>Frete</span>
                  <span className="text-green-600">Grátis</span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold mb-4">
                <span>Total</span>
                <span className="text-green-600">R$ 27,90</span>
              </div>

              <div className="border-t pt-4">
                <div className="flex items-start gap-3">
                  <img
                    src="https://api.lunoxpay.com.br/storage/productsImages/VTV4nddI2pL4qHKB0t0z2kpmjsdWZQDKADPyFElI.png"
                    alt="Tônico Africano"
                    className="w-16 h-16 object-contain bg-amber-50 rounded"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-sm">Tônico Africano</p>
                    <p className="text-xs text-gray-600">Qtd.: 1</p>
                    <p className="text-sm font-semibold mt-1">R$ 27,90</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Footer com formas de pagamento */}
        <div className="mt-12 text-center border-t pt-8">
          <p className="text-sm text-gray-600 mb-4">Formas de pagamento</p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center text-xs font-bold border">PIX</div>
            <div className="w-12 h-8 bg-gray-100 rounded flex items-center justify-center text-xs border">💳</div>
          </div>
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
            <Lock className="w-3 h-3" />
            PAGAMENTO 100% SEGURO
          </div>
        </div>
      </div>
    </div>
  );
}
