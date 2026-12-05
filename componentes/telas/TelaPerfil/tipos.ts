import type { PerfilRestaurante } from '@/contratos'
export type TelaPerfilProps = { perfil: PerfilRestaurante; aoMudar: (perfil: PerfilRestaurante) => void; aoConfirmar: () => void; confirmado: boolean }
