'use client'

import { useState } from 'react'
import { TelaResultado } from '@/componentes/telas/TelaResultado'
import { TelaGrade } from '@/componentes/telas/TelaGrade'
import { Botao } from '@/componentes/base'
import { leituras, apresentacoes, acoes } from '@/mocks/leituras'
import { diasIniciais, perfilInicial } from '@/mocks/perfil'
import type { EstadoTela } from '@/contratos'

const opcoes: { valor: EstadoTela; rotulo: string }[] = [
  { valor: 'carregando', rotulo: 'Carregando' },
  { valor: 'vazio', rotulo: 'Vazio' },
  { valor: 'parcial', rotulo: 'Leitura parcial' },
  { valor: 'fraca', rotulo: 'Evidência fraca' },
]

export function Conteudo() {
  const [estado, setEstado] = useState<EstadoTela>('fraca')
  const [dias, setDias] = useState(diasIniciais)
  const [confirmado, setConfirmado] = useState(false)
  return (
    <>
      <div className="exemplos-seletor" aria-label="Estado de exemplo">
        {opcoes.map(opcao => (
          <Botao
            key={opcao.valor}
            variante={estado === opcao.valor ? 'primario' : 'secundario'}
            aria-pressed={estado === opcao.valor}
            onClick={() => setEstado(opcao.valor)}
          >
            {opcao.rotulo}
          </Botao>
        ))}
      </div>
      <TelaResultado
        leitura={leituras[estado]}
        apresentacao={apresentacoes[estado]}
        acoes={acoes}
        estado={estado}
        modo="demonstracao"
      />
      {estado === 'parcial' && (
        <section className="secao">
          <TelaGrade
            dias={dias}
            aoMudar={setDias}
            aoConfirmar={() => setConfirmado(true)}
            unidadePadrao={perfilInicial.unidade}
            lacuna={apresentacoes.parcial.lacuna}
            confirmado={confirmado}
            modo="demonstracao"
          />
        </section>
      )}
    </>
  )
}
