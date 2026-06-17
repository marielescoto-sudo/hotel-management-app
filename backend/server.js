const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const EventCalculator = require('./calculator');

const app = express();
const calculator = new EventCalculator();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Rota principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// API para calcular O.S.
app.post('/api/calculate-event', (req, res) => {
  try {
    const eventData = req.body;

    // Validar dados obrigatórios
    if (!eventData.guests || !eventData.eventType || !eventData.buffet || !eventData.bebidas || !eventData.date || !eventData.time) {
      return res.status(400).json({ error: 'Dados incompletos. Verifique todos os campos obrigatórios.' });
    }

    // Calcular evento
    const orderOfService = calculator.generateOrderOfService(eventData);

    if (orderOfService.error) {
      return res.status(400).json(orderOfService);
    }

    res.json({
      success: true,
      data: orderOfService
    });
  } catch (error) {
    console.error('Erro ao calcular evento:', error);
    res.status(500).json({ error: 'Erro interno do servidor', details: error.message });
  }
});

// API para gerar markdown da O.S.
app.post('/api/generate-markdown', (req, res) => {
  try {
    const eventData = req.body;

    // Calcular evento
    const orderOfService = calculator.generateOrderOfService(eventData);

    // Formatar como Markdown
    const markdown = calculator.formatOrderAsMarkdown(orderOfService);

    res.json({
      success: true,
      markdown: markdown,
      data: orderOfService
    });
  } catch (error) {
    console.error('Erro ao gerar markdown:', error);
    res.status(500).json({ error: 'Erro ao gerar markdown', details: error.message });
  }
});

// API para obter métricas e preços
app.get('/api/metrics', (req, res) => {
  res.json({
    success: true,
    metrics: {
      consumo: {
        comidaPorPessoa: '400g',
        cervejaPorPessoa: '600ml',
        refrigerantePorPessoa: '400ml',
        vinhoPorPessoa: '1 garrafa para cada 3 pessoas'
      },
      precos: {
        buffetOuro: 'R$ 120,00/pessoa',
        buffetPremium: 'R$ 160,00/pessoa',
        bebidasStandard: 'R$ 40,00/pessoa',
        bebidasPremium: 'R$ 70,00/pessoa',
        salaoLocacao: 'R$ 4.000,00/diária'
      },
      capacidades: {
        salaoFestas: '250 pessoas'
      },
      descontos: {
        salaoLocacao: '10% para eventos com 2+ dias',
        alimentos: 'Sem desconto permitido',
        bebidas: 'Sem desconto permitido',
        servicosTI: 'Sem desconto permitido'
      }
    }
  });
});

// Rota de health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor funcionando normalmente' });
});

// Tratamento de erro 404
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`\n🏨 Sistema de Gestão Hoteleira iniciado em http://localhost:${PORT}`);
  console.log(`✅ Servidor rodando com sucesso!\n`);
});

module.exports = app;
