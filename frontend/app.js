// Aplicativo Frontend - Sistema de Gestão Hoteleira

class HotelEventApp {
    constructor() {
        this.eventForm = document.getElementById('eventForm');
        this.resultContainer = document.getElementById('resultContainer');
        this.errorContainer = document.getElementById('errorContainer');
        this.loadingContainer = document.getElementById('loadingContainer');
        this.resultContent = document.getElementById('resultContent');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.eventTypeSelect = document.getElementById('eventType');

        this.init();
    }

    init() {
        // Event listeners para abas
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn));
        });

        // Event listener para formulário
        this.eventForm.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Event listener para download
        this.downloadBtn.addEventListener('click', () => this.downloadOrderOfService());
    }

    switchTab(btn) {
        // Remove active de todos
        this.tabBtns.forEach(b => b.classList.remove('active'));
        // Adiciona active ao clicado
        btn.classList.add('active');
        // Atualiza select
        this.eventTypeSelect.value = btn.dataset.tab;
    }

    async handleFormSubmit(e) {
        e.preventDefault();

        // Coletar dados do formulário
        const formData = {
            eventType: document.getElementById('eventType').value,
            guests: parseInt(document.getElementById('guests').value),
            days: parseInt(document.getElementById('days').value),
            date: document.getElementById('date').value,
            time: document.getElementById('time').value,
            buffet: document.getElementById('buffet').value,
            bebidas: document.getElementById('bebidas').value
        };

        // Validações básicas
        if (!this.validateFormData(formData)) {
            return;
        }

        // Mostrar loading
        this.showLoading();

        try {
            // Enviar para backend
            const response = await fetch('/api/generate-markdown', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                this.showError(result.error || 'Erro ao processar evento');
                return;
            }

            // Armazenar dados para download
            this.currentOrderOfService = result.data;
            this.currentMarkdown = result.markdown;

            // Exibir resultado
            this.displayResult(result.markdown);
            this.hideLoading();
            this.hideError();
        } catch (error) {
            console.error('Erro:', error);
            this.showError('Erro ao conectar com o servidor');
            this.hideLoading();
        }
    }

    validateFormData(data) {
        if (data.guests > 250) {
            this.showError('❌ Número de convidados não pode exceder 250 pessoas');
            return false;
        }

        if (data.guests < 1) {
            this.showError('❌ Número de convidados deve ser pelo menos 1');
            return false;
        }

        return true;
    }

    displayResult(markdown) {
        // Converter markdown para HTML
        const html = this.markdownToHtml(markdown);
        this.resultContent.innerHTML = html;
        this.resultContainer.classList.remove('hidden');

        // Scroll para resultado
        this.resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    markdownToHtml(markdown) {
        let html = markdown;

        // Headers
        html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
        html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');

        // Listas
        html = html.replace(/^- (.*?)$/gm, '<li>$1</li>');
        html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');

        // Links
        html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');

        // Negrito
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');

        // Itálico
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/_(.*?)_/g, '<em>$1</em>');

        // Tabelas
        html = this.convertMarkdownTablesToHtml(html);

        // Linhas horizontais
        html = html.replace(/^---$/gm, '<hr>');

        // Quebras de linha
        html = html.replace(/\n/g, '<br>');

        return html;
    }

    convertMarkdownTablesToHtml(text) {
        // Padrão para tabelas markdown
        const tablePattern = /\|(.+)\n\|[-\s|:]+\n((?:\|.+\n?)*)/g;

        return text.replace(tablePattern, (match, header, rows) => {
            const headerCells = header.split('|').filter(cell => cell.trim());
            const headerHtml = '<tr>' + headerCells.map(cell => `<th>${cell.trim()}</th>`).join('') + '</tr>';

            const rowsArray = rows.trim().split('\n').filter(row => row.trim());
            const rowsHtml = rowsArray.map(row => {
                const cells = row.split('|').filter(cell => cell.trim());
                return '<tr>' + cells.map(cell => `<td>${cell.trim()}</td>`).join('') + '</tr>';
            }).join('');

            return `<table><thead>${headerHtml}</thead><tbody>${rowsHtml}</tbody></table>`;
        });
    }

    downloadOrderOfService() {
        if (!this.currentMarkdown) {
            alert('Nenhuma O.S. para baixar');
            return;
        }

        // Criar blob
        const blob = new Blob([this.currentMarkdown], { type: 'text/markdown' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `OS_${this.currentOrderOfService.summary.guests}_pessoas_${new Date().toISOString().split('T')[0]}.md`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        console.log('✅ O.S. baixada com sucesso!');
    }

    showLoading() {
        this.loadingContainer.classList.remove('hidden');
        this.hideError();
        this.resultContainer.classList.add('hidden');
    }

    hideLoading() {
        this.loadingContainer.classList.add('hidden');
    }

    showError(message) {
        document.getElementById('errorMessage').textContent = message;
        this.errorContainer.classList.remove('hidden');
        this.resultContainer.classList.add('hidden');
    }

    hideError() {
        this.errorContainer.classList.add('hidden');
    }
}

// Inicializar app quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    new HotelEventApp();
    console.log('✅ Aplicativo carregado com sucesso!');
});
