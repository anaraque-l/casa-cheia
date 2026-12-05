import type { PerfilRestaurante, DiaContagem, DadosMaterial } from '@/contratos'
export const perfilInicial: PerfilRestaurante = {funcionamento:[],beneficio:[],ocupacao:{},unidade:'comanda',fator:'2,0',origemFator:'padrao_categoria',ticket:'',unidadeTicket:'comanda',lugares:'',pratos:''}
export const diasIniciais: DiaContagem[] = []
export const materialInicial: DadosMaterial = {frase:'Você já conhece o benefício para comer aqui? É só apontar a câmera para o QR da mesa.',turnos:[]}
