import { LIMITE_VAZIO, SEMANAS_MINIMAS_DE_MAPA } from '@/lib/motor/padroes'
import { ELEGIVEIS_MINIMOS_NO_CONTROLE } from '@/lib/motor/controle'
import { PERCENTUAL_PADRAO_DE_SEGUNDA_CONFIRMACAO } from '@/logica/decisao-da-acao'

/**
 * O rodapé que a spec §5 manda aparecer em TODA tela, com o texto fixo.
 *
 * Texto fixo de propósito: é a frase que impede a banca de ler qualquer número
 * desta demonstração como resultado de restaurante real.
 *
 * **Por que as travas moram aqui e não numa tela própria.** Elas valem em toda
 * tela, então uma aba só para elas seria o único lugar onde ninguém passa na
 * hora que importa — e quem procurou exemplo de produto com tela de guardrail
 * não achou nenhum: o padrão é a trava aparecer junto da ação. Então a trava
 * de verdade continua onde ela age (a segunda confirmação no cartão, o "ainda
 * não sei" na tela dos resultados, a recusa do texto no kit) e este cartão é
 * só a lista declarada, fechada, de um lugar só.
 *
 * Os números vêm das constantes do próprio motor, importadas acima, e não de
 * texto copiado: se alguém mudar a régua no código, esta lista muda junto. É a
 * única forma de a declaração não virar mentira na semana seguinte.
 */
export function RodapeDoCase() {
  return (
    <footer className="cc-rodape">
      <details className="cc-travas">
        <summary>O que o Casa Cheia nunca faz</summary>
        <ul className="cc-lista-limpa">
          <li>
            <b>Não decide no lugar do dono.</b> Ação com custo acima de{' '}
            {PERCENTUAL_PADRAO_DE_SEGUNDA_CONFIRMACAO}% do ticket só é aprovada em dois
            cliques, com o pior caso escrito antes do primeiro.
          </li>
          <li>
            <b>Não inventa número.</b> Com menos de {SEMANAS_MINIMAS_DE_MAPA} semanas de
            check-ins não existe horário vazio nesta tela, e um turno só é chamado de
            vazio abaixo de {LIMITE_VAZIO * 100}% da mediana da casa.
          </li>
          <li>
            <b>Não chama de resultado o que não foi medido.</b> Com menos de{' '}
            {ELEGIVEIS_MINIMOS_NO_CONTROLE} clientes no grupo de controle, a tela diz
            “ainda não sei” em vez de dar um número.
          </li>
          <li>
            <b>Diz quem escreve.</b> O texto da semana vem de um modelo de IA do Google
            (Gemini), que recebe só números somados. No plano gratuito desta demonstração,
            o Google pode usar o pedido para melhorar os produtos dele.
          </li>
          <li>
            <b>Não pede nem guarda dado pessoal.</b> Não pergunta o nome do restaurante,
            e a casa que você cria some em 7 dias, ou antes, com &quot;Apagar meus
            dados&quot;. O seu endereço de internet vira um código que muda a cada dia.
            CPF, CNPJ, e-mail e telefone no texto livre são recusados antes de virar
            peça — e o Casa Cheia não apaga o trecho por você, porque a peça tem que
            sair dizendo o que você quis dizer.
          </li>
          <li>
            <b>Não gera QR, nem imagem de prato, nem peça fora da identidade do
            programa</b>, e não manda nada para a gráfica.
          </li>
        </ul>
      </details>
      <p className="cc-rodape-case">Dados sintéticos, não é produto oficial do iFood.</p>
    </footer>
  )
}
