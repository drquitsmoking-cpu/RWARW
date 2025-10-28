'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Check, Shield } from 'lucide-react';

function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="w-20 h-20 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center shadow-md overflow-hidden border-2 border-amber-300">
      {!hasError ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-contain p-1"
          onError={() => setHasError(true)}
        />
      ) : (
        <div className="text-4xl">🍾</div>
      )}
    </div>
  );
}

type Step = 1 | 2 | 3;

interface AddressData {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

interface PersonalData {
  name: string;
  email: string;
  phone: string;
}

interface PixData {
  brCode: string;
  qrCodeImage: string;
  transactionID: string;
  paymentLinkUrl: string;
}

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const provider = searchParams.get('provider') || 'woovi';

  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [timeRemaining, setTimeRemaining] = useState(14 * 60 + 25); // 14:25 em segundos
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [isLoadingPix, setIsLoadingPix] = useState(false);
  const [pixData, setPixData] = useState<PixData | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'PENDING' | 'COMPLETED' | 'EXPIRED'>('PENDING');

  const [addressData, setAddressData] = useState<AddressData>({
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
  });

  const [personalData, setPersonalData] = useState<PersonalData>({
    name: '',
    email: '',
    phone: '',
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
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoadingPix(true);

    try {
      // Escolher API baseada no provider
      const apiUrl = provider === 'planetpag' ? '/api/create-charge-planetpag' : '/api/create-charge';

      // Criar cobrança PIX
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          value: 27.90,
          customerName: personalData.name,
          customerEmail: personalData.email,
          customerPhone: personalData.phone,
          customerDocument: '',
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

  const handlePersonalDataSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep(2);
  };

  const handleCopyPix = () => {
    if (pixData?.brCode) {
      navigator.clipboard.writeText(pixData.brCode);
      alert('Código PIX copiado!');
    }
  };

  // Verificar status do pagamento a cada 5 segundos
  useEffect(() => {
    if (currentStep === 3 && pixData?.transactionID && paymentStatus === 'PENDING') {
      const interval = setInterval(async () => {
        try {
          const response = await fetch(`/api/check-payment?transactionID=${pixData.transactionID}`);
          const data = await response.json();

          if (data.success) {
            if (data.status === 'COMPLETED') {
              setPaymentStatus('COMPLETED');
              clearInterval(interval);
            } else if (data.status === 'EXPIRED') {
              setPaymentStatus('EXPIRED');
              clearInterval(interval);
            }
          }
        } catch (error) {
          console.error('Erro ao verificar status:', error);
        }
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [currentStep, pixData, paymentStatus]);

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

      // Foca no campo de número após preencher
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

  const formatCEP = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .substring(0, 9);
  };

  const formatPhone = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .substring(0, 15);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner de oferta */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 text-white py-3 text-center font-bold shadow-md">
        <div className="flex items-center justify-center gap-2 text-base">
          ⚡ OFERTA POR TEMPO LIMITADO ⚡
        </div>
        <div className="text-sm font-normal mt-1">
          Esta oferta expira em: {formatTime(timeRemaining)}
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 md:py-8 max-w-7xl">
        {/* Card do Produto */}
        <Card className="mb-4 md:mb-8 p-4 md:p-6 bg-gradient-to-br from-blue-50 to-white shadow-sm border-2">
          <div className="flex items-center gap-3 md:gap-4">
            <ProductImage
              src="https://api.lunoxpay.com.br/storage/productsImages/VTV4nddI2pL4qHKB0t0z2kpmjsdWZQDKADPyFElI.png"
              alt="Tônico Africano"
            />
            <div className="flex-1">
              <h2 className="text-lg md:text-2xl font-bold text-gray-900 mb-1">Tônico Africano</h2>
              <div className="flex flex-col md:flex-row md:items-baseline gap-0 md:gap-2">
                <span className="text-2xl md:text-3xl font-bold text-green-600">R$ 27,90</span>
                <span className="text-gray-600 text-xs md:text-sm">à vista no PIX</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 md:gap-6 mt-3">
            <div className="flex items-center gap-1.5 text-green-600 text-xs md:text-sm font-medium">
              <Check className="w-4 h-4 md:w-5 md:h-5" />
              <span>Imediato</span>
            </div>
            <div className="flex items-center gap-1.5 text-blue-600 text-xs md:text-sm font-medium">
              <Shield className="w-4 h-4 md:w-5 md:h-5" />
              <span>Seguro</span>
            </div>
          </div>
        </Card>

        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-4 md:gap-8">
          {/* Área principal - Formulários */}
          <div className="lg:col-span-2 lg:order-first">
            {/* Etapa 1: Dados Pessoais */}
            {currentStep === 1 && (
              <Card className="p-6 md:p-8 bg-white shadow-sm">
                <div className="text-center mb-6 md:mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                    Finalize sua Compra
                  </h2>
                  <p className="text-sm md:text-base text-gray-600">Preencha seus dados para continuar</p>
                </div>

                <form onSubmit={handlePersonalDataSubmit} className="space-y-4 md:space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm md:text-base">Nome Completo</Label>
                      <Input
                        id="name"
                        placeholder="Seu nome completo"
                        value={personalData.name}
                        onChange={(e) =>
                          setPersonalData({ ...personalData, name: e.target.value })
                        }
                        required
                        className="h-12 md:h-14 text-sm md:text-base"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm md:text-base">E-mail</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={personalData.email}
                        onChange={(e) =>
                          setPersonalData({ ...personalData, email: e.target.value })
                        }
                        required
                        className="h-12 md:h-14 text-sm md:text-base"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm md:text-base">Telefone</Label>
                      <Input
                        id="phone"
                        placeholder="(11) 99999-9999"
                        value={personalData.phone}
                        onChange={(e) =>
                          setPersonalData({
                            ...personalData,
                            phone: formatPhone(e.target.value),
                          })
                        }
                        required
                        className="h-12 md:h-14 text-sm md:text-base"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-14 md:h-16 bg-green-600 hover:bg-green-700 text-white text-base md:text-lg font-semibold mt-6"
                  >
                    Continuar para Endereço
                  </Button>
                </form>
              </Card>
            )}

            {/* Etapa 2: Endereço de Entrega */}
            {currentStep === 2 && (
              <Card className="p-6 md:p-8 bg-white shadow-sm">
                <div className="mb-6 md:mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                    Endereço de Entrega
                  </h2>
                  <p className="text-sm md:text-base text-gray-600">Informe onde devemos entregar seu pedido</p>
                </div>

                <form onSubmit={handleAddressSubmit} className="space-y-4 md:space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="cep" className="text-sm md:text-base">CEP</Label>
                    <div className="flex gap-2">
                      <Input
                        id="cep"
                        placeholder="00000-000"
                        value={addressData.cep}
                        onChange={(e) =>
                          setAddressData({
                            ...addressData,
                            cep: formatCEP(e.target.value),
                          })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleCepSearch();
                          }
                        }}
                        required
                        className="h-12 md:h-14 text-sm md:text-base flex-1"
                      />
                      <Button
                        type="button"
                        onClick={handleCepSearch}
                        disabled={isLoadingCep}
                        className="h-12 md:h-14 bg-green-600 hover:bg-green-700 text-white px-4 md:px-6 shrink-0"
                      >
                        {isLoadingCep ? (
                          <span className="flex items-center gap-2">
                            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                            <span className="hidden md:inline">Buscando...</span>
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <span>🔍</span>
                            <span className="hidden md:inline">Buscar</span>
                          </span>
                        )}
                      </Button>
                    </div>
                    {addressData.street && !isLoadingCep && (
                      <p className="text-xs md:text-sm text-green-600 flex items-center gap-1">
                        <Check className="w-3 h-3 md:w-4 md:h-4" />
                        Endereço encontrado automaticamente
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="street" className="text-sm md:text-base">Rua</Label>
                      <Input
                        id="street"
                        placeholder="Nome da rua"
                        value={addressData.street}
                        onChange={(e) =>
                          setAddressData({ ...addressData, street: e.target.value })
                        }
                        disabled={isLoadingCep}
                        required
                        className="h-12 md:h-14 text-sm md:text-base"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="number" className="text-sm md:text-base">Número</Label>
                      <Input
                        id="number"
                        placeholder="123"
                        value={addressData.number}
                        onChange={(e) =>
                          setAddressData({ ...addressData, number: e.target.value })
                        }
                        required
                        className="h-12 md:h-14 text-sm md:text-base"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="complement" className="text-sm md:text-base">Complemento (opcional)</Label>
                      <Input
                        id="complement"
                        placeholder="Apartamento, bloco, etc."
                        value={addressData.complement}
                        onChange={(e) =>
                          setAddressData({ ...addressData, complement: e.target.value })
                        }
                        className="h-12 md:h-14 text-sm md:text-base"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="neighborhood" className="text-sm md:text-base">Bairro</Label>
                      <Input
                        id="neighborhood"
                        placeholder="Nome do bairro"
                        value={addressData.neighborhood}
                        onChange={(e) =>
                          setAddressData({ ...addressData, neighborhood: e.target.value })
                        }
                        disabled={isLoadingCep}
                        required
                        className="h-12 md:h-14 text-sm md:text-base"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city" className="text-sm md:text-base">Cidade</Label>
                      <Input
                        id="city"
                        placeholder="Nome da cidade"
                        value={addressData.city}
                        onChange={(e) =>
                          setAddressData({ ...addressData, city: e.target.value })
                        }
                        disabled={isLoadingCep}
                        required
                        className="h-12 md:h-14 text-sm md:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state" className="text-sm md:text-base">Estado</Label>
                    <Select
                      value={addressData.state}
                      onValueChange={(value) =>
                        setAddressData({ ...addressData, state: value })
                      }
                      disabled={isLoadingCep}
                      required
                    >
                      <SelectTrigger className="h-12 md:h-14 text-sm md:text-base">
                        <SelectValue placeholder="Selecione o estado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AC">Acre</SelectItem>
                        <SelectItem value="AL">Alagoas</SelectItem>
                        <SelectItem value="AP">Amapá</SelectItem>
                        <SelectItem value="AM">Amazonas</SelectItem>
                        <SelectItem value="BA">Bahia</SelectItem>
                        <SelectItem value="CE">Ceará</SelectItem>
                        <SelectItem value="DF">Distrito Federal</SelectItem>
                        <SelectItem value="ES">Espírito Santo</SelectItem>
                        <SelectItem value="GO">Goiás</SelectItem>
                        <SelectItem value="MA">Maranhão</SelectItem>
                        <SelectItem value="MT">Mato Grosso</SelectItem>
                        <SelectItem value="MS">Mato Grosso do Sul</SelectItem>
                        <SelectItem value="MG">Minas Gerais</SelectItem>
                        <SelectItem value="PA">Pará</SelectItem>
                        <SelectItem value="PB">Paraíba</SelectItem>
                        <SelectItem value="PR">Paraná</SelectItem>
                        <SelectItem value="PE">Pernambuco</SelectItem>
                        <SelectItem value="PI">Piauí</SelectItem>
                        <SelectItem value="RJ">Rio de Janeiro</SelectItem>
                        <SelectItem value="RN">Rio Grande do Norte</SelectItem>
                        <SelectItem value="RS">Rio Grande do Sul</SelectItem>
                        <SelectItem value="RO">Rondônia</SelectItem>
                        <SelectItem value="RR">Roraima</SelectItem>
                        <SelectItem value="SC">Santa Catarina</SelectItem>
                        <SelectItem value="SP">São Paulo</SelectItem>
                        <SelectItem value="SE">Sergipe</SelectItem>
                        <SelectItem value="TO">Tocantins</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col md:flex-row gap-3 md:gap-4 mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setCurrentStep(1)}
                      className="w-full md:flex-1 h-14 md:h-16 text-base md:text-lg font-semibold order-2 md:order-1"
                    >
                      Voltar
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoadingPix}
                      className="w-full md:flex-1 h-14 md:h-16 bg-green-600 hover:bg-green-700 text-white text-base md:text-lg font-semibold order-1 md:order-2"
                    >
                      {isLoadingPix ? (
                        <span className="flex items-center justify-center gap-2">
                          <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                          Gerando PIX...
                        </span>
                      ) : (
                        'Continuar para Pagamento'
                      )}
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            {/* Etapa 3: Pagamento PIX */}
            {currentStep === 3 && (
              <Card className="p-6 md:p-8 bg-white shadow-sm">
                {paymentStatus === 'COMPLETED' ? (
                  // Pagamento confirmado
                  <div className="text-center py-8 md:py-12">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
                      <Check className="w-10 h-10 md:w-12 md:h-12 text-green-600" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                      Pagamento Confirmado!
                    </h2>
                    <p className="text-gray-600 text-base md:text-lg mb-4">
                      Seu pedido foi recebido com sucesso.
                    </p>
                    <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 md:p-6 max-w-md mx-auto">
                      <p className="text-green-800 font-semibold mb-2 text-sm md:text-base">
                        Valor pago: R$ 27,90
                      </p>
                      <p className="text-green-700 text-xs md:text-sm">
                        Em breve você receberá um e-mail com os detalhes do pedido.
                      </p>
                    </div>
                  </div>
                ) : (
                  // Aguardando pagamento
                  <>
                    <div className="text-center mb-6 md:mb-8">
                      <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4">
                        <span className="text-2xl md:text-3xl">💲</span>
                      </div>
                      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
                        Pagamento via PIX
                      </h2>
                      <p className="text-sm md:text-base text-gray-600">
                        Escaneie o QR Code ou copie o código PIX
                      </p>
                    </div>

                    {pixData ? (
                      <>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 md:p-8 mb-4 md:mb-6 bg-gray-50">
                          <div className="w-full max-w-[280px] md:w-64 md:h-64 mx-auto aspect-square bg-white rounded-lg flex items-center justify-center p-2">
                            <img
                              src={pixData.qrCodeImage}
                              alt="QR Code PIX"
                              className="w-full h-full object-contain"
                            />
                          </div>
                        </div>

                        <Button
                          onClick={handleCopyPix}
                          className="w-full h-14 md:h-16 bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-semibold mb-4 md:mb-6"
                        >
                          📋 Copiar código PIX
                        </Button>

                        <div className="bg-gray-50 rounded-lg p-4 md:p-6 mb-4 md:mb-6">
                          <h3 className="font-semibold text-sm md:text-base text-gray-900 mb-3">Como pagar:</h3>
                          <ol className="space-y-2 text-xs md:text-sm text-gray-700">
                            <li>1. Abra o app do seu banco</li>
                            <li>2. Escolha a opção PIX</li>
                            <li>3. Escaneie o QR Code ou cole o código copiado</li>
                            <li>4. Confirme o pagamento</li>
                          </ol>
                        </div>

                        <div className="text-center">
                          <p className="font-semibold text-base md:text-lg text-gray-900 mb-2">
                            Valor: <span className="text-green-600 text-xl md:text-2xl">R$ 27,90</span>
                          </p>
                          <p className="text-sm md:text-base text-gray-600 mb-2">
                            Aguardando confirmação do pagamento...
                          </p>
                          <div className="flex items-center justify-center gap-2 text-blue-600">
                            <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full" />
                            <span className="text-xs md:text-sm">Verificando pagamento</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8 md:py-12">
                        <div className="animate-spin w-10 h-10 md:w-12 md:h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
                        <p className="text-sm md:text-base text-gray-600">Gerando QR Code PIX...</p>
                      </div>
                    )}
                  </>
                )}
              </Card>
            )}
          </div>

          {/* Resumo do Pedido - Lateral / Topo Mobile */}
          <div className="lg:col-span-1 lg:order-last">
            <Card className="p-4 md:p-6 bg-white shadow-sm lg:sticky lg:top-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base md:text-lg font-bold text-gray-900">
                  Resumo do Pedido (1 item)
                </h3>
                <span className="text-gray-400 lg:hidden">▼</span>
              </div>

              <div className="space-y-3 md:space-y-4 border-t pt-3 md:pt-4">
                <div className="flex justify-between text-sm md:text-base text-gray-700">
                  <span>Subtotal:</span>
                  <span>R$ 27,90</span>
                </div>

                <div className="flex justify-between text-lg md:text-xl font-bold border-t pt-3 md:pt-4">
                  <span className="text-gray-900">Total:</span>
                  <span className="text-green-600">R$ 27,90</span>
                </div>

                <p className="text-xs md:text-sm text-gray-600">Pagamento via PIX</p>

                <div className="border-t pt-3 md:pt-4">
                  <h4 className="font-semibold text-sm md:text-base text-gray-900 mb-2">
                    Endereço de Entrega
                  </h4>
                  {addressData.street ? (
                    <div className="text-xs md:text-sm text-gray-700 space-y-1">
                      <p>
                        {addressData.street}, {addressData.number}
                      </p>
                      {addressData.complement && <p>{addressData.complement}</p>}
                      <p>
                        {addressData.city} - {addressData.state}
                      </p>
                      <p>CEP: {addressData.cep}</p>
                    </div>
                  ) : (
                    <p className="text-xs md:text-sm text-gray-400 italic">
                      Preencha o endereço ao lado
                    </p>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
