import type { ComponentPropsWithoutRef } from 'react'
export type BotaoProps = ComponentPropsWithoutRef<'button'> & { variante?: 'primario' | 'secundario' | 'texto'; carregando?: boolean }
