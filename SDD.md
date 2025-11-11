## **Documento de Especificação de Design de Software (SDD)**

**Projeto:** Oráculo de Tarô Digital com IA
**Versão:** 1.0
**Data:** 26/05/2024

---

### **1. Introdução**

#### **1.1. Propósito**
Este documento descreve a arquitetura, o design de componentes, a lógica de negócios e as interações de API para o "Oráculo de Tarô Digital". É uma aplicação web de página única (SPA) que realiza leituras de Tarô de três cartas (Passado, Presente, Futuro), utilizando a API da Pollinations.AI para gerar interpretações de texto personalizadas e convertê-las em áudio falado.

#### **1.2. Escopo**
O sistema incluirá:
*   Interface de usuário para iniciar e visualizar leituras.
*   Lógica para embaralhar e sortear 3 cartas de um baralho Rider-Waite-Smith.
*   Integração com a API de Texto da Pollinations para gerar interpretações.
*   Integração com a API de Áudio da Pollinations para sintetizar voz.
*   Animações de interface (virada de carta, efeito de digitação).
*   Gerenciamento de estados de carregamento e erro.

---

### **2. Arquitetura do Sistema**

O sistema seguirá uma arquitetura de três camadas:

1.  **Camada de Apresentação (Frontend):**
    *   **HTML:** Define a estrutura semântica da página (telas, botões, contêineres de cartas).
    *   **CSS:** Responsável pelo layout, design visual, tema (místico) e animações (flip 3D, fade-in, efeito de digitação).

2.  **Camada de Lógica (JavaScript):**
    *   Atua como o controlador principal (orquestrador).
    *   Gerencia o estado da aplicação.
    *   Manipula o DOM para atualizar a interface com base nas interações do usuário e respostas da API.
    *   Constrói os prompts para a IA.
    *   Realiza as chamadas assíncronas para as APIs da Pollinations.

3.  **Camada de Dados Externa (APIs Pollinations):**
    *   **API de Texto (`/openai`):** Recebe um prompt com as cartas sorteadas e retorna uma interpretação textual.
    *   **API de Áudio (`/{prompt}?model=openai-audio`):** Recebe o texto da interpretação e retorna um arquivo de áudio (MP3).

**Fluxo de Dados:**
`Usuário -> [Interface] -> [JS] -> API Pollinations (Texto) -> [JS] -> [Interface] -> [JS] -> API Pollinations (Áudio) -> [Interface] -> Usuário`

---

### **3. Design de Dados**

#### **3.1. Estrutura da Carta (`Card Object`)**
Cada carta será representada por um objeto JavaScript com a seguinte estrutura:

```typescript
{
  id: string,           // Ex: '00_fool', 'cups_01' (identificador único)
  name: string,         // Ex: 'O Louco', 'Ás de Copas'
  arcana: 'Maior' | 'Menor',
  suit?: 'Copas' | 'Espadas' | 'Paus' | 'Ouros', // Opcional, para Arcanos Menores
  number?: number,      // Opcional, para Arcanos Menores
  image: string         // Caminho para o arquivo da imagem (ex: 'assets/images/00_fool.jpg')
}
```
*Nota: Significados (`meaning_up`, `meaning_rev`) não são necessários, pois a IA os gerará dinamicamente.*

#### **3.2. O Baralho (`Deck`)**
O baralho completo será um array de 78 objetos `Card`, declarado em um arquivo separado (`src/data/tarotDeck.ts`) e tratado como **imutável**. As operações de embaralhamento e sorteio sempre trabalharão sobre uma cópia deste array original.

```typescript
// Em src/data/tarotDeck.ts
export const tarotDeck = [
  { id: '00_fool', name: 'O Louco', arcana: 'Maior', image: '...' },
  { id: '01_magician', name: 'O Mago', arcana: 'Maior', image: '...' },
  // ... 76 cartas restantes
];
```

---

### **4. Design de Componentes (Frontend)**

A interface será composta pelos seguintes componentes lógicos, mapeados para elementos HTML:

| ID do Elemento      | Tipo        | Propósito                                                                 | Estados Controlados por JS                                                                 |
| ------------------- | ----------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `#start-screen`     | `<section>` | Tela inicial com título e botão de início.                                 | Visível (`hidden` removido) no estado `IDLE`. Escondido (`hidden` adicionado) ao iniciar. |
| `#start-btn`        | `<button>`  | Inicia o fluxo de leitura.                                                | Desabilitado durante a leitura.                                                           |
| `#reading-area`     | `<section>` | Contêiner principal para a leitura das cartas.                            | Escondido no estado `IDLE`. Visível durante os estados `REVEALING` em diante.              |
| `.card-slot`        | `<div>`     | Contêiner para uma única carta (Passado, Presente, Futuro). Haverá 3.      | Preenchido dinamicamente com a imagem e a interpretação.                                  |
| `.card-image`       | `<img>`     | Exibe a face da carta.                                                     | O atributo `src` é atualizado com o caminho da imagem da carta sorteada.                   |
| `.card-back`        | `<div>`     | Exibe o verso do baralho.                                                 | Escondido quando a carta é revelada (classe `.revealed` adicionada ao pai).                |
| `.interpretation`   | `<p>`       | Exibe o texto da interpretação gerado pela IA.                             | O `textContent` é preenchido após a resposta da API de texto.                            |
| `#ai-loading`       | `<div>`     | Mensagem de "O oráculo está interpretando...".                             | Visível no estado `WAITING_FOR_AI`. Escondido nos outros estados.                          |
| `#play-audio-btn`   | `<button>`  | Botão para reproduzir o áudio da interpretação.                            | Desabilitado até que o áudio esteja pronto. Escondido até a interpretação ser exibida.      |
| `#reset-btn`        | `<button>`  | Botão para fazer uma nova leitura.                                         | Escondido até o estado `READING_COMPLETE`.                                                 |

---

### **5. Lógica Detalhada e Algoritmos**

#### **5.1. Gerenciamento de Estado da Aplicação**
O estado da aplicação será gerenciado por uma variável simples para controlar o fluxo e evitar ações concorrentes.

```typescript
type AppState = 'IDLE' | 'REVEALING' | 'WAITING_FOR_AI' | 'TYPING' | 'READING_COMPLETE';
```

#### **5.2. Fluxo Principal: `startReading()`**

1.  **Verificar Estado:** Se `appState !== 'IDLE'` e `appState !== 'READING_COMPLETE'`, abortar.
2.  **Atualizar Estado e UI:**
    *   `appState = 'REVEALING'`.
    *   Esconder `#start-screen`.
    *   Mostrar `#reading-area`.
    *   Limpar interpretações e áudios anteriores.
3.  **Embaralhar e Sortear:**
    *   Criar uma cópia de `tarotDeck`.
    *   Embaralhar a cópia usando o **algoritmo Fisher-Yates**.
    *   Sortear as 3 primeiras cartas: `const drawnCards = shuffledDeck.slice(0, 3);`.
4.  **Revelar Cartas:**
    *   Iterar sobre `drawnCards`.
    *   Para cada carta, atualizar o `src` do `.card-image` correspondente.
    *   Após um pequeno delay (ex: 500ms por carta), adicionar a classe `.revealed` ao `.card-slot` para ativar a animação CSS de flip.
5.  **Chamar IA:**
    *   Após a revelação das cartas, chamar `generateInterpretation(drawnCards)`.

#### **5.3. Geração de Interpretação: `generateInterpretation(cards)`**

1.  **Atualizar Estado e UI:**
    *   `appState = 'WAITING_FOR_AI'`.
    *   Mostrar `#ai-loading`.
2.  **Construir o Prompt:**
    *   Extrair os nomes das cartas.
    *   Montar o prompt (ver seção 6.1).
3.  **Chamar API (Assíncrono):**
    *   Usar `try...catch` para tratamento de erro.
    *   Fazer uma requisição `POST` para `https://text.pollinations.ai/openai` com o payload JSON.
    *   Aguardar (`await`) a resposta.
4.  **Processar Resposta:**
    *   Em caso de sucesso, extrair o texto da resposta JSON.
    *   Definir `appState = 'TYPING'`.
    *   Em caso de erro, chamar `handleError(error)`.

#### **5.4. Exibição da Interpretação: Efeito de Digitação**

1.  **Efeito de Digitação:**
    *   Quando `appState` é `TYPING`, iniciar um `setInterval` para adicionar um caractere do texto da interpretação ao `displayedText` a cada 30ms.
2.  **Transição para Completo:**
    *   Quando o efeito de digitação termina, definir `appState = 'READING_COMPLETE'`.
    *   Chamar `generateSpeech(text)`.

#### **5.5. Geração de Áudio: `generateSpeech(text)`**

1.  **Chamar API (Assíncrono):**
    *   Codificar o `text` para URL.
    *   Fazer uma requisição `GET` para `https://text.pollinations.ai/{encodedText}?model=openai-audio&voice=nova`.
    *   Aguardar (`await`) a resposta, que será um blob de áudio.
2.  **Processar Resposta:**
    *   Criar uma URL para o blob: `const audioUrl = URL.createObjectURL(responseBlob);`.
    *   Criar um novo elemento `<audio>` e definir `audioElement.src = audioUrl;`.
    *   Habilitar o `#play-audio-btn` e anexar um evento `click` para chamar `audioElement.play()`.

#### **5.6. Reset da Leitura: `resetReading()`**

1.  **Resetar Estado:** `appState = 'IDLE'`.
2.  **Limpar UI:**
    *   Pausar e limpar a fonte do áudio.
    *   Limpar cartas sorteadas, interpretação e texto exibido.
    *   Esconder `#reading-area` e mostrar `#start-screen`.

---

### **6. Integração de API**

#### **6.1. API de Texto (`/openai`)**

*   **Endpoint:** `POST https://text.pollinations.ai/openai`
*   **Headers:** `Content-Type: application/json`
*   **Prompt de Sistema:** "Você é um oráculo de Tarô experiente e místico. Sua tarefa é fornecer uma interpretação profunda e coesa para uma leitura de três cartas (Passado, Presente, Futuro). Seja inspirador, mas direto. A resposta deve ser em português e ter no máximo 3 parágrafos."
*   **Resposta Esperada:** JSON com a interpretação em `choices[0].message.content`.

#### **6.2. API de Áudio (Text-to-Speech)**

*   **Endpoint:** `GET https://text.pollinations.ai/{prompt}?model=openai-audio&voice=nova`
*   **Resposta Esperada:** Um arquivo de áudio (MP3) como um blob.

---

### **7. Tratamento de Erros**

*   **Erros de Rede/API:** Blocos `try...catch` em todas as funções de API.
*   **Tratamento de Erro:** Exibir uma notificação de erro (usando `showError` do `src/utils/toast.ts`) e resetar o aplicativo para o estado `IDLE` para permitir uma nova tentativa.

---

### **8. Lógica de UX e CSS**

*   **Animação de Flip (CSS):** Controlada pela classe `.revealed` no `.card-slot`.
*   **Efeito de Digitação (JS):** Implementado no `ReadingArea` usando `useEffect` e `setInterval`.
*   **Feedback de Carregamento:** Gerenciado pela visibilidade de `#ai-loading` e pelo estado dos botões.