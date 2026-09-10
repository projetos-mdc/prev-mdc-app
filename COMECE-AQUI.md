# 🚀 COMECE AQUI - Passo a Passo Simples

Você é leigo? Sem problemas! Siga **EXATAMENTE** estes passos:

---

## ✅ PASSO 1: CRIAR TABELAS NO SUPABASE (2 minutos)

1. **Abra:** https://app.supabase.com
2. **Selecione** seu projeto Prev MDC
3. **Clique** em "SQL Editor" (menu esquerdo)
4. **Clique** em "New Query"
5. **Abra este arquivo:** `agendamentos-setup.sql` (pasta raiz do projeto)
6. **Copie TUDO** (Ctrl+A, Ctrl+C)
7. **Cole** na janela SQL (Ctrl+V)
8. **Aperte** Ctrl+Enter (ou clique "Run")
9. ✅ **PRONTO!** Tudo criado!

**Viu a mensagem de sucesso? Continuamos!**

---

## ✅ PASSO 2: INSTALAR DEPENDÊNCIAS (30 segundos)

1. **Abra** Terminal (ou PowerShell)
2. **Vá para a pasta** do projeto:
```bash
cd C:\Users\Danilo\Dropbox\CLAUDE\prev-mdc-app
```

3. **Se NÃO rodou `npm install` antes:**
```bash
npm install
```

4. ✅ **Esperaaaaa** finalizarr...

---

## ✅ PASSO 3: LIGAR O SERVIDOR (1 minuto)

1. **No mesmo Terminal:**
```bash
npm run dev
```

2. **Veja a mensagem:**
```
✓ Ready in 1.2s
➜ Local:   http://localhost:3000
```

3. ✅ **Servidor ligado!**

---

## ✅ PASSO 4: TESTAR UMA API (1 minuto)

1. **Abra outro Terminal/PowerShell**
2. **Cole este comando:**

```bash
curl http://localhost:3000/api/procedimentos
```

3. **Se vir algo assim, tudo funciona!**
```json
[
  { "id": 1, "nome": "Limpeza", "tipo": "diarista" },
  { "id": 2, "nome": "Restauração", "tipo": "diarista" },
  ...
]
```

---

## 🎉 **PRONTO! TUDO FUNCIONANDO!**

---

## 📖 PRÓXIMOS PASSOS

### **Quer um FRONTEND bonito?** 

Diga um destes:

**OPÇÃO A:** "Cria um Dashboard com tabelas"
- Tabelas para ver/editar dados
- Botões para criar/deletar
- Bem simples

**OPÇÃO B:** "Cria um Dashboard completo"
- Gráficos bonitos
- Botão para "Gerar Agenda"
- Modal para sugestões
- Filtros avançados

**OPÇÃO C:** "Cria um importador de PDF"
- Você faz upload de um PDF
- Sistema extrai os dados automaticamente
- Cria appointments sozinho

---

## ⚠️ ERROS COMUNS

### "Erro ao executar SQL"
→ **Solução:** Copiou tudo o arquivo? Colou tudo? Execute de novo.

### "Connection refused em localhost:3000"
→ **Solução:** Você rodou `npm run dev`? Se sim, espera mais um pouco (pode levar 10s).

### "curl: command not found"
→ **Solução:** Você está usando PowerShell Windows? Use isto ao invés:
```bash
Invoke-WebRequest -Uri "http://localhost:3000/api/procedimentos"
```

### "Erro de credenciais Supabase"
→ **Solução:** Verifique `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxx
```

---

## 📞 ESTÁ PRESO?

1. Verifique se completou **TODOS os 4 passos** acima
2. Tente novamente (às vezes precisa reiniciar)
3. Se ainda não funcionar, grite! 📢

---

## 🎯 PRÓXIMO

Quando tudo estiver funcionando, avise:
> "Tudo pronto! Quer que eu crie o Frontend?"

E escolha qual OPÇÃO quer (A, B ou C).

---

**Sucesso! 🚀**
