import axios from "axios";
import { api } from "./client";

interface CardData {
  number: string;
  cvc: string;
  exp_month: string;
  exp_year: string;
  card_holder: string;
}

interface AcceptanceData {
  acceptance_token: string;
  permalink: string;
}

export interface Acceptance {
  terms: AcceptanceData;
  personalData: AcceptanceData;
}

export async function getAcceptance() {
  const { data } = await api.get<Acceptance>("/payments/acceptance");

  return data;
}

export async function tokenizeCard(card: CardData) {
  const { data } = await axios.post(
    `${import.meta.env.VITE_WOM_API_URL}/tokens/cards`,
    card,
    {
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_WOM_PUBLIC_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 20000,
    },
  );

  return data.data.id as string;
}
