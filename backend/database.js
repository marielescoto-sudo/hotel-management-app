// Simulação de Database em JSON
// Em produção, seria integrado com MongoDB, PostgreSQL, etc.

const fs = require('fs');
const path = require('path');

class Database {
  constructor() {
    this.dbPath = path.join(__dirname, '../data/events.json');
    this.ensureDatabaseExists();
  }

  ensureDatabaseExists() {
    const dataDir = path.join(__dirname, '../data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (!fs.existsSync(this.dbPath)) {
      fs.writeFileSync(this.dbPath, JSON.stringify({ events: [] }, null, 2));
    }
  }

  // Salvar novo evento
  saveEvent(eventData) {
    try {
      const data = JSON.parse(fs.readFileSync(this.dbPath, 'utf8'));
      const newEvent = {
        id: Date.now().toString(),
        ...eventData,
        createdAt: new Date().toISOString()
      };
      data.events.push(newEvent);
      fs.writeFileSync(this.dbPath, JSON.stringify(data, null, 2));
      return newEvent;
    } catch (error) {
      console.error('Erro ao salvar evento:', error);
      throw error;
    }
  }

  // Obter todos os eventos
  getAllEvents() {
    try {
      const data = JSON.parse(fs.readFileSync(this.dbPath, 'utf8'));
      return data.events;
    } catch (error) {
      console.error('Erro ao obter eventos:', error);
      return [];
    }
  }

  // Obter evento por ID
  getEventById(id) {
    try {
      const data = JSON.parse(fs.readFileSync(this.dbPath, 'utf8'));
      return data.events.find(event => event.id === id);
    } catch (error) {
      console.error('Erro ao obter evento:', error);
      return null;
    }
  }

  // Atualizar evento
  updateEvent(id, updates) {
    try {
      const data = JSON.parse(fs.readFileSync(this.dbPath, 'utf8'));
      const eventIndex = data.events.findIndex(event => event.id === id);
      if (eventIndex !== -1) {
        data.events[eventIndex] = {
          ...data.events[eventIndex],
          ...updates,
          updatedAt: new Date().toISOString()
        };
        fs.writeFileSync(this.dbPath, JSON.stringify(data, null, 2));
        return data.events[eventIndex];
      }
      return null;
    } catch (error) {
      console.error('Erro ao atualizar evento:', error);
      throw error;
    }
  }

  // Deletar evento
  deleteEvent(id) {
    try {
      const data = JSON.parse(fs.readFileSync(this.dbPath, 'utf8'));
      data.events = data.events.filter(event => event.id !== id);
      fs.writeFileSync(this.dbPath, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error('Erro ao deletar evento:', error);
      throw error;
    }
  }
}

module.exports = new Database();
