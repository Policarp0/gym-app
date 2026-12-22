import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { Texto } from './componentes';
import { cores, espaco, fontes, raio } from './tema';

/** Barras verticais simples (ex.: séries efetivas por semana). */
export function GraficoDeBarras({ dados, meta, altura = 140 }: { dados: { rotulo: string; valor: number; destaque?: boolean }[]; meta?: number; altura?: number }) {
  const maximo = Math.max(1, meta ?? 0, ...dados.map((d) => d.valor));
  return (
    <View style={{ gap: espaco.s }}>
      <View style={{ height: altura, flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
        {meta ? <View style={{ position: 'absolute', left: 0, right: 0, bottom: (meta / maximo) * altura, borderTopWidth: 2, borderStyle: 'dashed', borderColor: cores.textoSecundario }} /> : null}
        {dados.map((d, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            {d.valor > 0 ? (
              <Texto v="legenda" style={{ fontFamily: fontes.numero, fontSize: 13 }}>
                {Number.isInteger(d.valor) ? d.valor : d.valor.toFixed(1)}
              </Texto>
            ) : null}
            <View
              style={{
                width: '100%',
                height: Math.max(4, (d.valor / maximo) * (altura - 18)),
                borderRadius: raio.p,
                backgroundColor: d.destaque ? cores.primaria : d.valor > 0 ? cores.primariaEscura : cores.superficie2,
              }}
            />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {dados.map((d, i) => (
          <Texto key={i} v="legenda" centro style={{ flex: 1, fontSize: 10 }}>
            {d.rotulo}
          </Texto>
        ))}
      </View>
    </View>
  );
}

/** Linha de evolução (ex.: melhor carga por sessão). */
export function GraficoDeLinha({ pontos, largura, altura = 160, sufixo = '' }: { pontos: { x: string; y: number }[]; largura: number; altura?: number; sufixo?: string }) {
  if (pontos.length === 0) return null;
  const margem = 24;
  const ys = pontos.map((p) => p.y);
  const min = Math.min(...ys);
  const max = Math.max(...ys);
  const faixa = max - min || 1;
  const px = (i: number) => margem + (pontos.length === 1 ? (largura - 2 * margem) / 2 : (i / (pontos.length - 1)) * (largura - 2 * margem));
  const py = (y: number) => altura - margem - ((y - min) / faixa) * (altura - 2 * margem);
  const linha = pontos.map((p, i) => `${px(i)},${py(p.y)}`).join(' ');
  return (
    <Svg width={largura} height={altura}>
      <Line x1={margem} y1={altura - margem} x2={largura - margem} y2={altura - margem} stroke={cores.borda} strokeWidth={2} />
      <Polyline points={linha} fill="none" stroke={cores.primaria} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
      {pontos.map((p, i) => (
        <Circle key={i} cx={px(i)} cy={py(p.y)} r={5} fill={cores.fundo} stroke={cores.primaria} strokeWidth={3} />
      ))}
      <SvgText x={px(pontos.length - 1)} y={py(pontos[pontos.length - 1].y) - 12} fill={cores.texto} fontSize={14} fontWeight="bold" textAnchor="end">
        {`${pontos[pontos.length - 1].y}${sufixo}`}
      </SvgText>
      <SvgText x={margem} y={altura - 6} fill={cores.textoSecundario} fontSize={11}>
        {pontos[0].x}
      </SvgText>
      <SvgText x={largura - margem} y={altura - 6} fill={cores.textoSecundario} fontSize={11} textAnchor="end">
        {pontos[pontos.length - 1].x}
      </SvgText>
    </Svg>
  );
}
