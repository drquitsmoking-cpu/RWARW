'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Shield, Lock, Zap } from 'lucide-react';

export default function SelectionPage() {
  const router = useRouter();
  const [selectedLayout, setSelectedLayout] = useState<'v1' | 'v2'>('v1');
  const [selectedProvider, setSelectedProvider] = useState<'woovi' | 'planetpag'>('woovi');

  const handleStart = () => {
    router.push(`/checkout/${selectedLayout}?provider=${selectedProvider}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-6 max-w-6xl">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Configuração do Checkout</h1>
            <div className="flex items-center gap-2 text-green-600 text-sm font-semibold">
              <Lock className="w-4 h-4" />
              100% Seguro
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Banner de destaque */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <Zap className="w-4 h-4" />
            Sistema de Checkout Multi-Layout
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Escolha sua Experiência de Checkout
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Selecione o layout e o provedor de pagamento que melhor se adequa ao seu negócio
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Seleção de Layout */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</span>
              Escolha o Layout
            </h3>

            <div className="space-y-4">
              {/* Layout V1 */}
              <Card
                onClick={() => setSelectedLayout('v1')}
                className={`p-6 cursor-pointer transition-all ${
                  selectedLayout === 'v1'
                    ? 'border-2 border-purple-600 shadow-lg bg-purple-50'
                    : 'border-2 border-gray-200 hover:border-purple-300'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                      Layout V1 - Moderno
                      {selectedLayout === 'v1' && (
                        <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded">Selecionado</span>
                      )}
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Design mobile-first minimalista e limpo
                    </p>
                  </div>
                  {selectedLayout === 'v1' && (
                    <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>Banner vermelho com timer</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>Design minimalista</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>Ideal para e-commerce moderno</span>
                  </div>
                </div>
              </Card>

              {/* Layout V2 */}
              <Card
                onClick={() => setSelectedLayout('v2')}
                className={`p-6 cursor-pointer transition-all ${
                  selectedLayout === 'v2'
                    ? 'border-2 border-purple-600 shadow-lg bg-purple-50'
                    : 'border-2 border-gray-200 hover:border-purple-300'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                      Layout V2 - Corporativo
                      {selectedLayout === 'v2' && (
                        <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded">Selecionado</span>
                      )}
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Step-by-step progressivo com CPF
                    </p>
                  </div>
                  {selectedLayout === 'v2' && (
                    <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>Banner roxo com timer</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>Etapas colapsáveis</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>Inclui campo CPF</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>Ideal para e-commerce tradicional</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Seleção de Provedor */}
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</span>
              Escolha o Provedor PIX
            </h3>

            <div className="space-y-4">
              {/* Woovi */}
              <Card
                onClick={() => setSelectedProvider('woovi')}
                className={`p-6 cursor-pointer transition-all ${
                  selectedProvider === 'woovi'
                    ? 'border-2 border-blue-600 shadow-lg bg-blue-50'
                    : 'border-2 border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                      Woovi (OpenPix)
                      {selectedProvider === 'woovi' && (
                        <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded">Selecionado</span>
                      )}
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Plataforma completa de pagamentos PIX
                    </p>
                  </div>
                  {selectedProvider === 'woovi' && (
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>Verificação automática de pagamento</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>QR Code dinâmico</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>Webhook de confirmação</span>
                  </div>
                </div>
              </Card>

              {/* PlanetPag */}
              <Card
                onClick={() => setSelectedProvider('planetpag')}
                className={`p-6 cursor-pointer transition-all ${
                  selectedProvider === 'planetpag'
                    ? 'border-2 border-blue-600 shadow-lg bg-blue-50'
                    : 'border-2 border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                      PlanetPag
                      {selectedProvider === 'planetpag' && (
                        <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded">Selecionado</span>
                      )}
                    </h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Solução de pagamentos PIX rápida
                    </p>
                  </div>
                  {selectedProvider === 'planetpag' && (
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>Processamento rápido</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>QR Code em base64</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>Callback de status</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Resumo e Botão */}
        <Card className="p-8 bg-gradient-to-br from-purple-600 to-blue-600 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-bold mb-2">Configuração Selecionada</h3>
              <div className="flex items-center gap-4 text-sm">
                <div className="bg-white/20 px-4 py-2 rounded-lg">
                  <span className="font-semibold">Layout:</span> {selectedLayout === 'v1' ? 'V1 - Moderno' : 'V2 - Corporativo'}
                </div>
                <div className="bg-white/20 px-4 py-2 rounded-lg">
                  <span className="font-semibold">Provedor:</span> {selectedProvider === 'woovi' ? 'Woovi' : 'PlanetPag'}
                </div>
              </div>
            </div>
            <Button
              onClick={handleStart}
              className="bg-white text-purple-600 hover:bg-gray-100 font-bold text-lg px-8 py-6 h-auto"
              size="lg"
            >
              Iniciar Checkout →
            </Button>
          </div>
        </Card>

        {/* Benefícios */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">100% Seguro</h4>
            <p className="text-sm text-gray-600">Pagamentos criptografados e seguros</p>
          </div>
          <div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-6 h-6 text-blue-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Confirmação Instantânea</h4>
            <p className="text-sm text-gray-600">Receba confirmação em segundos</p>
          </div>
          <div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-6 h-6 text-purple-600" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Totalmente Responsivo</h4>
            <p className="text-sm text-gray-600">Funciona perfeitamente em mobile e desktop</p>
          </div>
        </div>
      </div>
    </div>
  );
}
