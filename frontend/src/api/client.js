import axios from 'axios';
import { API_BASE } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export async function getHealth() {
  const { data } = await api.get('/health');
  return data;
}

export async function getMeta() {
  const { data } = await api.get('/meta');
  return data;
}

export async function predictFlow(flowPayload) {
  const { data } = await api.post('/predict', flowPayload);
  return data;
}

export async function getModelComparison() {
  const { data } = await api.get('/models/comparison');
  return data;
}

export async function getTrafficLive(attackBias = 0.35) {
  const { data } = await api.get('/traffic/live', { params: { attack_bias: attackBias } });
  return data;
}

export async function getTrafficSimulate(count = 5, attackBias = 0.35) {
  const { data } = await api.get('/traffic/simulate', {
    params: { count, attack_bias: attackBias },
  });
  return data;
}

export default api;
