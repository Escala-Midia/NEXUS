# NEXUS OS — Pacote Atualizado

Este arquivo ZIP contém os arquivos prontos do **NEXUS OS** com:

1. **Menu lateral e Perfil**
   - Item **Perfil** posicionado no topo do menu lateral, acima de **Assistente**, com transições rápidas e alvos de toque amplos (`>= 44px`).
   - **Nome de exibição** com fallback automático para o nome da conta Google e campo **Como o Nexus deve chamar você** (`preferredAddress`).
   - **Foto de perfil e mascote**: upload/seleção de avatar com fallback automático para a foto da conta Google e opção de usar o **mascote animado** como padrão visual do assistente.
   - **Persistência e sincronização bidirecional**: salva localmente (`localStorage`) e sincroniza com Supabase (`user_profiles`) quando configurado.

2. **Configurações (separadas do Perfil)**
   - **TTS e Voz**: ativar/desativar leitura em voz alta, velocidade, tom, volume, idioma/voz do navegador, prévia de voz e estilo/personalidade.
   - **Preferências técnicas/operacionais**: comportamento de envio, telemetria local, modo de sincronização e limpeza de cache offline.
   - **Conta Google**: exibe nome, e-mail e foto da conta conectada, troca de conta Google e saída com limpeza segura da sessão ativa.

3. **Remoção de segurança interna**
   - Sem telas, senhas, PINs ou controles internos de segurança; autenticação e sessão delegadas exclusivamente à conta Google.

## Arquivos incluídos
- `index.html`
- `style.css`
- `script.js`
- `sw.js`
- `manifest.json`
- `supabase_user_profiles.sql`
