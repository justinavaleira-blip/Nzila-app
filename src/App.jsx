        </div>
        <button
          onClick={() => setSosOpen(true)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-bold text-white"
        >
          <ShieldAlert size={17} /> SOS do Motorista
        </button>
      </section>
    </div>
  );
}

function SOSPanel({ selected, message, send }) {
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-800">
        <b>Emergência activa.</b>
        <p className="mt-1 text-xs">
          A mensagem inclui os dados da viatura e a última localização disponível.
        </p>
      </div>

      <button
        onClick={() => send("wa", CENTRAL, message)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-bold text-white"
      >
        <MessageCircle size={17} /> Enviar SOS WhatsApp — Central Nzila
      </button>
      <button
        onClick={() => send("sms", CENTRAL, message)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold"
      >
        <Phone size={17} /> Enviar SMS — Central Nzila
      </button>
      <button
        onClick={() => send("wa", selected.operator, message)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 py-3 text-sm font-bold text-white"
      >
        <MessageCircle size={17} /> Enviar SOS WhatsApp — {selected.company}
      </button>
      <button
        onClick={() => send("sms", selected.operator, message)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold"
      >
        <Phone size={17} /> Enviar SMS — {selected.company}
      </button>

      <p className="text-[11px] text-slate-400">
        O envio depende da aplicação de mensagens e da confirmação do utilizador.


