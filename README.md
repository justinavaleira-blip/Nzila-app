# Nzila — agregador de táxis privados em Luanda

Aplicação web React + Tailwind CSS com Leaflet/OpenStreetMap e OSRM para calcular rotas rodoviárias reais.

## Requisitos
- Node.js 18 ou superior
- npm

## Executar localmente
```bash
npm install
npm run dev
```
Abrir o endereço indicado pelo Vite (normalmente http://localhost:5173).

## Criar versão de produção
```bash
npm run build
npm run preview
```

## Logótipo oficial
O logótipo oficial fornecido foi incluído em `public/nzila-logo.webp`. O projeto usa exatamente essa imagem no cabeçalho e na página de acompanhamento. Se o ficheiro não existir, é apresentado um fallback textual temporário. Não foi criado um logótipo alternativo.

## Serviços externos
- Mapa: OpenStreetMap (tiles públicos).
- Rotas: OSRM público em `https://router.project-osrm.org`.
- A rota devolvida por OSRM é usada para calcular a distância, estimar preços e desenhar a linha no mapa.

Os serviços públicos são adequados para prototipagem e testes, não constituem um SLA de produção. Para lançamento comercial, contratar/instalar infraestrutura de tiles e roteamento ou um fornecedor com limites e disponibilidade definidos.

## O que já está funcional nesta versão
- 22 localidades de Luanda com as coordenadas fornecidas.
- Pedido de rota OSRM real e cálculo da distância rodoviária.
- Comparação de ofertas simuladas de Vambazar, Yango e Heetch.
- Ordenação por preço, tempo de chegada e conforto/avaliação.
- Mapa Leaflet com linha da rota e ícone SVG de viatura.
- Fluxo de chegada, embarque, pagamento QR simulado, viagem e recibo.
- Painel de motorista e QR para apresentação.
- Ações WhatsApp, SMS, partilha familiar e cópia de link.
- Ecrã de acompanhamento `?acompanhar=true`.
- Painel SOS com envio iniciado pelo utilizador.

## Limitações importantes antes de produção
Esta é uma base funcional de protótipo, não um sistema transacional de transporte em produção.

1. **Pagamentos:** a leitura QR e o débito da carteira são simulações locais. Para cobrar dinheiro real é necessário integrar um PSP/banco autorizado, validar assinaturas/webhooks e implementar reconciliação e estornos.
2. **GPS ao vivo:** a posição do carro é animada sobre a geometria da rota. Não há ainda recolha GPS real do telemóvel do motorista nem transmissão em tempo real. Isso requer app autenticada do motorista, consentimento, permissões de localização e backend com WebSockets.
3. **Ofertas:** tarifas, ETA, disponibilidade e categorias são simuladas com parâmetros configuráveis; não consultam APIs privadas das operadoras.
4. **SMS/WhatsApp:** os botões abrem os aplicativos ou endereços correspondentes. O envio final depende da confirmação do utilizador. Para SMS automático é necessário gateway autorizado; WhatsApp Business requer integração e aprovação.
5. **Autenticação e dados:** não há backend, contas, persistência, painel de operador ou proteção contra fraude. Esses elementos devem ser adicionados antes de uso comercial.
6. **Dados pessoais:** os nomes, matrículas e números apresentados são dados fornecidos para demonstração. Obter autorização e validar os dados antes de publicar.

## Próximos passos recomendados para produção
- Backend NestJS, PostgreSQL e autenticação com RBAC.
- Aplicação móvel Flutter para passageiro e motorista.
- GPS real com consentimento e WebSocket.
- Integração de pagamentos Multicaixa Express/PSP com ambiente sandbox e produção.
- Integração formal com operadores e APIs de despacho.
- Auditoria, monitorização, backups, testes de carga e política de privacidade.

## Instalação em Android e iPhone (PWA)

O projeto inclui manifest, ícones criados a partir do logótipo oficial e service worker. Para instalar nos dois sistemas, primeiro publique a pasta `dist` num alojamento com HTTPS e domínio acessível.

### Criar a versão web instalável
```bash
npm install
npm run build
```
Publique o conteúdo da pasta `dist` num serviço de hospedagem HTTPS (por exemplo, Vercel, Netlify ou alojamento próprio). Não abra o `index.html` diretamente do ZIP: a instalação PWA exige HTTPS ou localhost.

### Android
1. Abra o endereço HTTPS da Nzila no Google Chrome.
2. Abra o menu ⋮.
3. Escolha **Instalar aplicação** ou **Adicionar ao ecrã inicial**.
4. Confirme a instalação.

### iPhone
1. Abra o endereço HTTPS da Nzila no Safari.
2. Toque em **Partilhar**.
3. Escolha **Adicionar ao ecrã principal**.
4. Ative **Abrir como aplicação web**, se essa opção aparecer, e toque em **Adicionar**.

A PWA instala a mesma aplicação web nos dois sistemas. Isto não gera um APK Android nem um IPA iOS e não publica automaticamente a Nzila na Play Store ou App Store. Para distribuição nas lojas, é necessário um processo adicional de empacotamento, testes e aprovação.

### Limites da utilização offline
O service worker guarda a estrutura básica da aplicação. Mapas, rotas OSRM, preços dinâmicos e outras operações online continuam a exigir internet. Esta PWA não transforma as simulações de pagamento em pagamentos reais.
