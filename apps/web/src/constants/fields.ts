import type { QualityRow } from '../types/dashboard'

export const FIELD_LABELS: Record<string, string> = {
  name: 'Nome',
  identification: 'CPF',
  document: 'RG',
  cellphone: 'Celular',
  gender: 'Gênero',
  civil_status: 'Estado Civil',
  phone: 'Telefone',
  email: 'E-mail',
  occupation: 'Ocupação',
  street: 'Rua',
  postalcode: 'CEP',
  region: 'Bairro',
  city: 'Cidade',
  state: 'Estado',
  country: 'País',
  birthdate: 'Data de aniversário',
  origin: 'Origem',
}

export const FIELDS_ORDER: (keyof QualityRow)[] = [
  'name',
  'street',
  'region',
  'city',
  'state',
  'birthdate',
  'origin',
]
