
'use client';

import { useEffect, useMemo, useState } from 'react';

// ====== CONFIG GERAL (EDITE AQUI) ======
const SOCIAL = {
  instagram: 'https://www.instagram.com/rainhadoaco.oficial', // edite se necessário
  whatsappNumber: '5527999999999', // DDI+DDD+número, ex: 55 27 99999-9999 -> '5527999999999'
  catalogo: 'https://rainhadoaco.com.br/catalogo', // link do catálogo online (edite)
  email: 'comercial@rainhadoaco.com.br',
};

type Modelo = 'manual' | 'automatica';
type MotorTipo = 'ac' | 'dc';

type Porta = {
  largura: number; // metros
  altura: number;  // metros
};

type Opcionais = {
  caixaProtecao: boolean;
  kitAntirruido: boolean;
  nobreak: boolean;         // somente DC
  vidroTranslucido: boolean;
};

type Orcamento = {
  nome: string;
  modelo: Modelo | null;
  portas: Porta[];
  motorTipo: MotorTipo | null;
  pintura: string | null;
  opcionais: Opcionais;
};

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// ===== CONFIGURAÇÕES RÁPIDAS (ajuste livre) =====
const PRECO = {
  m2_chapa18_gl: 420, // R$/m²
  montagem_manual_m2: 120,
  montagem_auto_m2: 160,
  motor_ac_ate600: 1890,
  motor_dc_ate500: 2390,
  central_mobgate: 490,
  controle_remoto: 90,
  caixa_protecao: 690,
  kit_antirruido: 260,
  nobreak_dc: 390,
  vidro_translucido_m2: 260,
  pintura_m2: 110,
};

const LIMITES = {
  maxPortas: 5
};

const cores = [
  'Branco Neve', 'Preto Grafite', 'Cinza Chumbo', 'Azul Royal', 'Vermelho Ferrari',
  'Amarelo WEG', 'Verde Bandeira'
];

// ===== TEXTOS EXPLICATIVOS =====
const DIFERENCIAIS = [
  { t: 'AÇO GL GALVALUME — à prova de ferrugem', d: 'Liga de zinco + alumínio + silício. Até 3× mais resistente à maresia que galvanizado comum.' },
  { t: 'CHAPA 18 (1,20 mm) — a mais forte da categoria', d: 'Cerca de 60% mais espessa que chapa 22. Não amassa, não empena, maior vida útil.' },
  { t: 'MOTOR TITANIUM FORCE', d: 'Engrenagem de cobre, estrutura metálica reforçada e precisão alemã para uso intenso.' },
  { t: 'TRAVAMENTO ANTIVANDALISMO + GUIAS REFORÇADAS', d: 'Freio eletromecânico e travas embutidas invisíveis para segurança máxima.' },
  { t: 'MOBGATE (abrir pelo celular)', d: 'Controle via app, usuários, registro de aberturas e integração com automação.' },
  { t: 'GARANTIA REAL DE 8 ANOS', d: 'Assistência técnica própria, plantão 24h e estoque de peças.' },
];

const EXPLICA_OPCIONAIS: Record<keyof Opcionais, string> = {
  caixaProtecao: 'Protege o conjunto eixo + motor de intempéries, poeira e vandalismo, além de acabamento premium. Recomendado para lojas de rua e shoppings.',
  kitAntirruido: 'Perfis, vedantes e ajustes que reduzem ruídos e entrada de poeira/água. Ideal para operação diária e conforto do entorno.',
  nobreak: 'Exclusivo para motor DC: permite abrir/fechar mesmo sem energia. Essencial onde não pode parar.',
  vidroTranslucido: 'Faixa translúcida (acrílico/vidro) para vitrine com visibilidade e luz natural, sem abrir mão da segurança.'
};

export default function Page() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Orcamento>({
    nome: '',
    modelo: null,
    portas: [{ largura: 2.5, altura: 2.4 }],
    motorTipo: null,
    pintura: 'Branco Neve',
    opcionais: {
      caixaProtecao: true,
      kitAntirruido: true,
      nobreak: false,
      vidroTranslucido: false,
    },
  });

  // persistência simples
  useEffect(() => {
    const saved = localStorage.getItem('orc-rainha');
    if (saved) setData(JSON.parse(saved));
  }, []);
  useEffect(() => {
    localStorage.setItem('orc-rainha', JSON.stringify(data));
  }, [data]);

  const areaTotal = useMemo(() => data.portas.reduce((s, p) => s + p.altura * p.largura, 0), [data.portas]);

  const precoBase = useMemo(() => {
    if (!data.modelo) return 0;
    const m2 = areaTotal;
    const precoChapas = m2 * PRECO.m2_chapa18_gl;
    const montagem = m2 * (data.modelo === 'manual' ? PRECO.montagem_manual_m2 : PRECO.montagem_auto_m2);
    return precoChapas + montagem;
  }, [data.modelo, areaTotal]);

  const precoMotor = useMemo(() => {
    if (data.modelo !== 'automatica') return 0;
    return (data.motorTipo === 'dc' ? PRECO.motor_dc_ate500 : PRECO.motor_ac_ate600) + PRECO.central_mobgate + 2 * PRECO.controle_remoto;
  }, [data.modelo, data.motorTipo]);

  const precoOpcionais = useMemo(() => {
    let total = 0;
    if (data.opcionais.caixaProtecao) total += PRECO.caixa_protecao;
    if (data.opcionais.kitAntirruido) total += PRECO.kit_antirruido;
    if (data.opcionais.nobreak && data.motorTipo === 'dc') total += PRECO.nobreak_dc;
    if (data.opcionais.vidroTranslucido) total += areaTotal * PRECO.vidro_translucido_m2;
    return total;
  }, [data.opcionais, areaTotal, data.motorTipo]);

  const precoPintura = useMemo(() => areaTotal * PRECO.pintura_m2, [areaTotal]);

  const total = useMemo(() => precoBase + precoMotor + precoOpcionais + precoPintura, [precoBase, precoMotor, precoOpcionais, precoPintura]);

  const avancar = () => setStep(s => Math.min(s + 1, 8));
  const voltar = () => setStep(s => Math.max(s - 1, 1));

  const addPorta = () => {
    if (data.portas.length >= LIMITES.maxPortas) return;
    setData({ ...data, portas: [...data.portas, { largura: 2.5, altura: 2.4 }] });
  };
  const rmPorta = (idx: number) => {
    const novo = data.portas.filter((_, i) => i !== idx);
    setData({ ...data, portas: novo });
  };

  const nomeSaudacao = data.nome ? `, ${data.nome}` : '';

  const waLink = `https://wa.me/${SOCIAL.whatsappNumber}?text=${encodeURIComponent(`Olá! Quero orçamento. Nome: ${data.nome || ''} • Modelo: ${data.modelo || ''} • Motor: ${data.motorTipo || ''} • Área: ${areaTotal.toFixed(2)} m² • Total Estimado: ${moeda(total)}`)}`;

  return (
    <div className="container">
      {/* TOP CTAs */}
      <div style={{display:'flex', gap:8, justifyContent:'flex-end', marginTop:10}}>
        <a className="btn" href={SOCIAL.catalogo} target="_blank" rel="noreferrer">📘 Ver catálogo</a>
        <a className="btn" href={SOCIAL.instagram} target="_blank" rel="noreferrer">📸 Instagram</a>
        <a className="btn primary" href={waLink} target="_blank" rel="noreferrer">💬 WhatsApp</a>
      </div>

      <div className="stepper">
        {[1,2,3,4,5,6,7,8].map(n => (
          <div key={n} className={`step-dot ${step===n ? 'active' : ''}`}>{n}</div>
        ))}
      </div>

      {step === 1 && (
        <div className="card">
          <h2>Boas-vindas</h2>
          <p>Olá{nomeSaudacao}! Seja bem-vindo ao <strong>Orçamentador Oficial da Rainha do Aço</strong>. Sua cotação fica pronta em menos de 1 minuto — rápido e fácil.</p>
          <div className="hr"></div>
          <label>Seu nome</label>
          <input className="input" placeholder="Digite seu nome" value={data.nome} onChange={e => setData({ ...data, nome: e.target.value })}/>
          <div style={{display:'flex', gap:12, marginTop:16}}>
            <button className="btn" onClick={avancar} disabled={!data.nome}>Começar</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="card">
          <h2>2) Escolha o modelo</h2>
          <p className="small">Selecione o tipo de porta ideal para seu uso.</p>
          <div className="grid">
            <button className="btn ghost" onClick={()=>setData({...data, modelo:'manual', motorTipo:null})}>
              🔹 Manual — sistema tradicional sem motor
            </button>
            <button className="btn ghost" onClick={()=>setData({...data, modelo:'automatica', motorTipo:'dc'})}>
              🔸 Automática — abertura por controle ou celular (MobGate)
            </button>
          </div>
          <div className="hr"></div>
          <div className="grid">
            <div className="card">
              <strong>Manual — indicado para:</strong>
              <ul>
                <li>Locais de baixo movimento e menor custo inicial</li>
                <li>Garagens, depósitos ou uso ocasional</li>
              </ul>
              <p className="mini">Abertura suave por molas internas. Sem energia elétrica.</p>
            </div>
            <div className="card">
              <strong>Automática — indicado para:</strong>
              <ul>
                <li>Lojas e comércios com alta frequência</li>
                <li>Conveniência de abrir pelo celular (MobGate)</li>
              </ul>
              <p className="mini">Motor Titanium Force com travamento anti-vandalismo e segurança.</p>
            </div>
          </div>
          <div className="row" style={{marginTop:16}}>
            <button className="btn" onClick={voltar}>Voltar</button>
            <button className="btn primary" onClick={avancar} disabled={!data.modelo}>Continuar</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card">
          <h2>3) Medidas do vão</h2>
          <p className="small">Informe largura e altura em metros. Você pode orçar até {LIMITES.maxPortas} portas.</p>
          <table className="table">
            <thead>
              <tr><th>#</th><th>Largura (m)</th><th>Altura (m)</th><th></th></tr>
            </thead>
            <tbody>
              {data.portas.map((p, i) => (
                <tr key={i}>
                  <td>{i+1}</td>
                  <td><input className="input" type="number" min="0.6" step="0.01" value={p.largura} onChange={e=>{
                    const v = parseFloat(e.target.value || '0');
                    const novo = [...data.portas]; novo[i] = { ...novo[i], largura: v }; setData({ ...data, portas: novo });
                  }}/></td>
                  <td><input className="input" type="number" min="0.6" step="0.01" value={p.altura} onChange={e=>{
                    const v = parseFloat(e.target.value || '0');
                    const novo = [...data.portas]; novo[i] = { ...novo[i], altura: v }; setData({ ...data, portas: novo });
                  }}/></td>
                  <td>{data.portas.length > 1 && <button className="btn" onClick={()=>rmPorta(i)}>Remover</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="row" style={{marginTop:8}}>
            <button className="btn" onClick={addPorta} disabled={data.portas.length>=LIMITES.maxPortas}>+ Adicionar porta</button>
            <span className="mini">Área total: <strong>{areaTotal.toFixed(2)} m²</strong></span>
          </div>
          <div className="row" style={{marginTop:16}}>
            <button className="btn" onClick={voltar}>Voltar</button>
            <button className="btn primary" onClick={avancar} disabled={areaTotal <= 0.5}>Continuar</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="card">
          <h2>4) Opcionais exclusivos (com explicação)</h2>
          <div className="grid">
            <label className="row">
              <input type="checkbox" checked={data.opcionais.caixaProtecao} onChange={e=>setData({...data, opcionais:{...data.opcionais, caixaProtecao:e.target.checked}})}/>
              <span>Caixa de proteção p/ eixo & motor</span>
            </label>
            <p className="mini">{EXPLICA_OPCIONAIS.caixaProtecao}</p>
            <label className="row">
              <input type="checkbox" checked={data.opcionais.kitAntirruido} onChange={e=>setData({...data, opcionais:{...data.opcionais, kitAntirruido:e.target.checked}})}/>
              <span>Kit antirruído & vedação</span>
            </label>
            <p className="mini">{EXPLICA_OPCIONAIS.kitAntirruido}</p>
            <label className="row">
              <input type="checkbox" checked={data.opcionais.vidroTranslucido} onChange={e=>setData({...data, opcionais:{...data.opcionais, vidroTranslucido:e.target.checked}})}/>
              <span>Seção translúcida (vidro/acrílico)</span>
            </label>
            <p className="mini">{EXPLICA_OPCIONAIS.vidroTranslucido}</p>
            {data.modelo === 'automatica' && (
              <>
                <label className="row">
                  <input type="checkbox" checked={data.opcionais.nobreak} onChange={e=>setData({...data, opcionais:{...data.opcionais, nobreak:e.target.checked}})}/>
                  <span>No-break (apenas motor DC)</span>
                </label>
                <p className="mini">{EXPLICA_OPCIONAIS.nobreak}</p>
              </>
            )}
          </div>
          <div className="row" style={{marginTop:16}}>
            <button className="btn" onClick={voltar}>Voltar</button>
            <button className="btn primary" onClick={avancar}>Continuar</button>
          </div>
        </div>
      )}

      {step === 5 && data.modelo === 'automatica' && (
        <div className="card">
          <h2>5) Motor Titanium Force (AC x DC)</h2>
          <p className="mini">Ambos com travamento anti-vandalismo e MobGate.</p>
          <div className="grid">
            <button className={`btn ghost`} onClick={()=>setData({...data, motorTipo:'ac', opcionais:{...data.opcionais, nobreak:false}})}>
              ⚙️ Motor AC 600 kg — robusto, econômico, ideal para uso frequente.
            </button>
            <button className={`btn ghost`} onClick={()=>setData({...data, motorTipo:'dc'})}>
              ⚡ Motor DC 500 kg — mais silencioso, suave, permite no-break.
            </button>
          </div>
          <ul className="small">
            <li><strong>AC:</strong> Excelente custo-benefício. Recomendado para comércios com abertura diária.</li>
            <li><strong>DC:</strong> Operação silenciosa e estável. Possibilidade de no-break para não parar na falta de energia.</li>
          </ul>
          <div className="row" style={{marginTop:16}}>
            <button className="btn" onClick={voltar}>Voltar</button>
            <button className="btn primary" onClick={avancar} disabled={!data.motorTipo}>Continuar</button>
          </div>
        </div>
      )}

      {step === 5 && data.modelo === 'manual' && (
        <div className="card">
          <h2>5) Pintura eletrostática</h2>
          <p className="small">Selecione a cor desejada para sua porta.</p>
          <select className="select" value={data.pintura ?? ''} onChange={e=>setData({...data, pintura:e.target.value})}>
            {cores.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="row" style={{marginTop:16}}>
            <button className="btn" onClick={voltar}>Voltar</button>
            <button className="btn primary" onClick={()=>setStep(7)}>Continuar</button>
          </div>
        </div>
      )}

      {step === 6 && data.modelo === 'automatica' && (
        <div className="card">
          <h2>6) Pintura eletrostática</h2>
          <p className="small">Selecione a cor desejada para sua porta.</p>
          <select className="select" value={data.pintura ?? ''} onChange={e=>setData({...data, pintura:e.target.value})}>
            {cores.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="row" style={{marginTop:16}}>
            <button className="btn" onClick={voltar}>Voltar</button>
            <button className="btn primary" onClick={avancar}>Continuar</button>
          </div>
        </div>
      )}

      {step === 7 && (
        <div className="card">
          <h2>7) Diferenciais exclusivos Rainha do Aço</h2>
          <div className="grid">
            {DIFERENCIAIS.map((it, idx) => (
              <div className="card" key={idx}>
                <strong>{it.t}</strong>
                <p className="small">{it.d}</p>
              </div>
            ))}
          </div>
          <div className="row" style={{marginTop:16}}>
            <button className="btn" onClick={voltar}>Voltar</button>
            <button className="btn primary" onClick={avancar}>Ir para resumo</button>
          </div>
        </div>
      )}

      {step === 8 && (
        <div className="card">
          <h2>Resumo & Estimativa</h2>
          <div className="grid">
            <div className="card">
              <div className="kv"><span>Cliente</span><strong>{data.nome || '-'}</strong></div>
              <div className="kv"><span>Modelo</span><strong>{data.modelo === 'manual' ? 'Manual' : 'Automática'}</strong></div>
              {data.modelo === 'automatica' && <div className="kv"><span>Motor</span><strong>{data.motorTipo?.toUpperCase()}</strong></div>}
              <div className="kv"><span>Área total</span><strong>{areaTotal.toFixed(2)} m²</strong></div>
              <div className="kv"><span>Pintura</span><strong>{data.pintura}</strong></div>
              <div className="kv"><span>Opcionais</span>
                <span>
                  {Object.entries(data.opcionais).filter(([k,v]) => v).length>0 ? (
                    Object.entries(data.opcionais).filter(([k,v])=>v).map(([k])=> <span key={k} className="tag" style={{marginRight:6}}>{k}</span> )
                  ) : 'Nenhum'}
                </span>
              </div>
            </div>
            <div className="card">
              <div className="kv"><span>Base (chapas + montagem)</span><strong>{moeda(precoBase)}</strong></div>
              {data.modelo === 'automatica' && <div className="kv"><span>Motor + central + 2 controles</span><strong>{moeda(precoMotor)}</strong></div>}
              <div className="kv"><span>Opcionais</span><strong>{moeda(precoOpcionais)}</strong></div>
              <div className="kv"><span>Pintura</span><strong>{moeda(precoPintura)}</strong></div>
              <div className="kv"><span><strong>Total estimado</strong></span><strong>{moeda(total)}</strong></div>
              <p className="mini">Valores estimados para referência. Medição técnica e projeto podem alterar o orçamento final.</p>
              <div className="row" style={{marginTop:8, flexWrap:'wrap', gap:8}}>
                <button className="btn primary" onClick={()=>{
                  const payload = {
                    assunto: "Solicitação de orçamento – Orçamentador Online",
                    nome: data.nome,
                    modelo: data.modelo,
                    motor: data.motorTipo,
                    pintura: data.pintura,
                    portas: data.portas,
                    opcionais: data.opcionais,
                    areaTotal,
                    totalEstimado: total
                  };
                  const body = encodeURIComponent(JSON.stringify(payload, null, 2));
                  window.location.href = `mailto:${SOCIAL.email}?subject=${encodeURIComponent('Orçamento • Rainha do Aço')}&body=${body}`;
                }}>Enviar por e-mail</button>
                <a className="btn" href={waLink} target="_blank" rel="noreferrer">Enviar pelo WhatsApp</a>
                <a className="btn" href={SOCIAL.catalogo} target="_blank" rel="noreferrer">Abrir catálogo</a>
                <a className="btn" href={SOCIAL.instagram} target="_blank" rel="noreferrer">Ver Instagram</a>
                <button className="btn" onClick={()=>setStep(1)}>Novo orçamento</button>
              </div>
            </div>
          </div>

          <div className="hr"></div>
          <details>
            <summary>Ver diferenciais exclusivos (lista completa)</summary>
            <ul className="small">
              {DIFERENCIAIS.map((d, i) => <li key={i}><strong>{d.t}</strong> — {d.d}</li>)}
            </ul>
          </details>

          <div className="footer">
            Rainha do Aço 👑 · A maior indústria de portas inteligentes do ES · Tecnologia alemã · Padrão internacional
          </div>
        </div>
      )}
    </div>
  );
}
