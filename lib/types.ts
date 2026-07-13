export type Tag = 'real' | 'prototype' | 'ai' | 'design' | 'crowd' | 'community'

export type Stage =
  | 'Idea'
  | 'Sketch'
  | 'Prototype'
  | 'Testing'
  | 'Manufacturing'
  | 'Released'

export interface Product {
  id: number
  name: string
  cat: string
  tag: Tag
  price: string
  intent: number
  emoji: string
  bg: string
  creator: string
  stage: Stage
}

export interface Drop {
  id: number
  name: string
  creator: string
  emoji: string
  bg: string
  price: number
  winners: number
  entries: number
}

export interface Transaction {
  desc: string
  meta: string
  amt: string
  cls: 'pos' | 'neg' | 'real'
}

export interface CartItem {
  name: string
  emoji: string
  price: string
  tag: Tag
}

export interface TagMeta {
  label: string
  color: string
}
