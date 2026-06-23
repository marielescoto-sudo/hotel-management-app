# 🏨 Sistema de Gestão Hoteleira - Event Management

Aplicativo de inteligência artificial para gestão de eventos hoteleiros, desenvolvido especificamente para ajudar gerentes de eventos a planejar, calcular insumos e gerar Ordens de Serviço (O.S.) instantâneas.

## 🎯 Objetivo Principal

Processar dados de eventos, calcular quantidades exatas de alimentos e bebidas, definir preços por pessoa, organizar cronogramas e gerar Ordens de Serviço digitalizadas com todos os cálculos de valores acertados.

## 📊 Público-Alvo e Abas Principais

- 💒 **Casamentos** - Eventos sofisticados e personalizados (Branco, Dourado e Rosas)
- 🎂 **Aniversários** - Celebrações diversas (Confetes e Chapéus Coloridos)
- 🏢 **Eventos Corporativos** - Reuniões, conferências e seminários (Branco, Preto e Dourado)
- 🍽️ **Jantares Comemorativos** - Jantares temáticos e corporativos (Branco e Azul Bebê)

## 📈 Métricas de Consumo Padrão

### Alimentos
- **Consumo por Pessoa:** 400g (entradas + prato principal + sobremesa)

### Bebidas (Festa de até 5h)
- **Cerveja:** 600ml por pessoa
- **Refrigerante/Água:** 400ml por pessoa
- **Vinho/Espumante:** 1 garrafa para cada 3 pessoas

### Preços Base
- **Buffet Ouro:** R$ 120,00/pessoa
- **Buffet Premium:** R$ 160,00/pessoa
- **Pacote Bebidas Standard:** R$ 40,00/pessoa
- **Pacote Bebidas Premium:** R$ 70,00/pessoa
- **Locação de Espaço (Salão de Festas):** R$ 4.000,00/diária (Capacidade: 250 pessoas)

## ⚙️ Restrições Operacionais

### ✅ Permitido:
- Máximo 10% de desconto na diária do salão para eventos de 2+ dias
- Sugerir espaços com capacidade >= número de participantes

### ❌ Proibido:
- Descontos em Alimentos & Bebidas (A&B)
- Descontos em serviços de TI/Som
- Sugerir salas menores que o número de participantes

## 🚀 Como Usar

1. Selecione a aba de tipo de evento
2. Insira o número de pessoas e data do evento
3. Escolha os pacotes de alimentos e bebidas
4. O sistema calcula automaticamente as quantidades e preços
5. Gere a Ordem de Serviço (O.S.) pronta para enviar ao cliente

## 📁 Estrutura do Projeto

```
hotel-management-app/
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── backend/
│   ├── server.js
│   ├── calculator.js
│   ├── database.js
│   └── routes.js
├── README.md
└── package.json
```

## 🛠️ Tecnologias

- **Frontend:** HTML5, CSS3, JavaScript
- **Backend:** Node.js, Express
- **Database:** JSON (simulado)

## 📌 Instalação e Execução

```bash
# Instalar dependências
npm install

# Iniciar servidor (desenvolvimento)
npm run dev

# Iniciar servidor (produção)
npm start
```

Acesse: `http://localhost:3000`
