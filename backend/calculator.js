// Sistema de Cálculo de Eventos e Ordens de Serviço

const METRICS = {
  // Consumo padrão por pessoa
  foodPerPerson: 0.4, // 400g
  beerPerPerson: 0.6, // 600ml
  sodaPerPerson: 0.4, // 400ml
  wineBottlesPerThreePeople: 1,

  // Preços base
  prices: {
    buffetOuro: 120.00,
    buffetPremium: 160.00,
    bebidasStandard: 40.00,
    bebidasPremium: 70.00,
    salaoLocacao: 4000.00
  },

  // Capacidades
  salaoCapacity: 250
};

const EVENT_TYPES = {
  casamentos: 'Casamentos',
  aniversarios: 'Aniversários',
  corporativos: 'Eventos Corporativos',
  jantares: 'Jantares Comemorativos'
};

class EventCalculator {
  constructor() {
    this.metrics = METRICS;
  }

  // Validar capacidade do espaço
  validateCapacity(guests) {
    if (guests > this.metrics.salaoCapacity) {
      return {
        valid: false,
        message: `Número de convidados (${guests}) excede a capacidade máxima (${this.metrics.salaoCapacity})`
      };
    }
    return { valid: true, message: 'Capacidade válida' };
  }

  // Calcular quantidade de alimentos
  calculateFood(guests) {
    const totalKg = (guests * this.metrics.foodPerPerson) / 1000;
    return {
      totalGrams: guests * this.metrics.foodPerPerson,
      totalKg: totalKg,
      description: `${totalKg.toFixed(1)} kg total (400g/pessoa)`
    };
  }

  // Calcular quantidade de bebidas
  calculateBeverages(guests) {
    const beerLiters = (guests * this.metrics.beerPerPerson) / 1000;
    const sodaLiters = (guests * this.metrics.sodaPerPerson) / 1000;
    const wineBottles = Math.ceil((guests / 3) * this.metrics.wineBottlesPerThreePeople);

    return {
      beer: beerLiters,
      soda: sodaLiters,
      wine: wineBottles,
      description: `${beerLiters.toFixed(0)}L Cerveja / ${sodaLiters.toFixed(0)}L Refri e Água / ${wineBottles} Garrafas Espumante`
    };
  }

  // Calcular preço de locação com desconto aplicável
  calculateVenuePrice(days) {
    const basePrice = this.metrics.prices.salaoLocacao;
    const discount = days >= 2 ? 0.10 : 0; // 10% de desconto para 2+ dias
    const totalPrice = basePrice * days * (1 - discount);

    return {
      basePrice: basePrice * days,
      discount: basePrice * days * discount,
      finalPrice: totalPrice,
      hasDiscount: discount > 0,
      discountPercentage: discount * 100,
      days: days
    };
  }

  // Gerar Ordem de Serviço
  generateOrderOfService(eventData) {
    // Validar entrada
    const validation = this.validateCapacity(eventData.guests);
    if (!validation.valid) {
      return { error: validation.message };
    }

    // Calcular componentes
    const food = this.calculateFood(eventData.guests);
    const beverages = this.calculateBeverages(eventData.guests);
    const venue = this.calculateVenuePrice(eventData.days);

    // Preços selecionados
    const buffetPrice = eventData.buffet === 'ouro' 
      ? this.metrics.prices.buffetOuro 
      : this.metrics.prices.buffetPremium;
    
    const bebidasPrice = eventData.bebidas === 'standard' 
      ? this.metrics.prices.bebidasStandard 
      : this.metrics.prices.bebidasPremium;

    // Calcular totais
    const foodTotal = eventData.guests * buffetPrice;
    const beveragesTotal = eventData.guests * bebidasPrice;
    const venueTotal = venue.finalPrice;
    const grandTotal = foodTotal + beveragesTotal + venueTotal;
    const costPerPerson = (foodTotal + beveragesTotal) / eventData.guests;

    // Montar O.S.
    return {
      eventType: EVENT_TYPES[eventData.eventType] || 'Evento',
      venue: 'Salão de Festas',
      venueCapacity: this.metrics.salaoCapacity,
      requestedCapacity: eventData.guests,
      duration: eventData.days,
      date: eventData.date,
      time: eventData.time,
      items: [
        {
          name: `Buffet ${eventData.buffet === 'ouro' ? 'Ouro' : 'Premium'} (Entrada + Principal)`,
          quantity: food.description,
          unitPrice: buffetPrice.toFixed(2),
          totalPrice: foodTotal.toFixed(2)
        },
        {
          name: `Pacote Bebidas ${eventData.bebidas === 'standard' ? 'Standard' : 'Premium'}`,
          quantity: beverages.description,
          unitPrice: bebidasPrice.toFixed(2),
          totalPrice: beveragesTotal.toFixed(2)
        },
        {
          name: 'Locação do Salão',
          quantity: `${eventData.days} Diária(s)`,
          unitPrice: '-',
          totalPrice: venueTotal.toFixed(2),
          discount: venue.hasDiscount ? `${venue.discountPercentage}% aplicado` : 'Sem desconto'
        }
      ],
      summary: {
        guests: eventData.guests,
        costPerPerson: costPerPerson.toFixed(2),
        grandTotal: grandTotal.toFixed(2),
        currency: 'BRL'
      },
      disclaimer: 'Estimativa preliminar sujeita à disponibilidade de agenda e insumos.',
      generatedAt: new Date().toLocaleString('pt-BR')
    };
  }

  // Formatar O.S. para Markdown
  formatOrderAsMarkdown(os) {
    if (os.error) {
      return `❌ **Erro:** ${os.error}`;
    }

    let markdown = `[Aba Ativa: ${os.eventType}]\n\n`;
    
    markdown += `## 📅 Calendário e Cronograma do Evento\n\n`;
    markdown += `- **Tipo de Evento:** ${os.eventType}\n`;
    markdown += `- **Data:** ${os.date}\n`;
    markdown += `- **Horário:** ${os.time}\n`;
    markdown += `- **Espaço Reservado:** ${os.venue} (Capacidade: ${os.venueCapacity} pax | Ocupação Solicitada: ${os.requestedCapacity} pax - ✅ OK)\n`;
    markdown += `- **Duração Estimada:** ${os.duration} Diária(s) ${os.duration >= 2 ? '(10% de desconto na locação)' : '(Sem direito a desconto)'}\n\n`;

    markdown += `## 🍽️ Lista de Consumo Calculada (Alimentos & Bebidas)\n\n`;
    markdown += `| Item Selecionado | Cálculo de Consumo Total | Preço por Pessoa | Valor Total |\n`;
    markdown += `|---|---|---|---|\n`;
    
    os.items.forEach(item => {
      markdown += `| ${item.name} | ${item.quantity} | R$ ${item.unitPrice} | R$ ${item.totalPrice} |\n`;
    });

    markdown += `\n## 📝 Ordem de Serviço (O.S.) para Envio ao Cliente\n\n`;
    markdown += `- **Número de Convidados:** ${os.summary.guests} pessoas\n`;
    markdown += `- **Custo por Pessoa (A&B):** R$ ${os.summary.costPerPerson} / pessoa\n`;
    markdown += `- **VALOR TOTAL ACERTADO:** R$ ${os.summary.grandTotal}\n\n`;
    markdown += `---\n\n`;
    markdown += `📋 *${os.disclaimer}*\n`;
    markdown += `\n⏰ **Gerado em:** ${os.generatedAt}`;

    return markdown;
  }
}

module.exports = EventCalculator;
