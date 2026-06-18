import http from '@/api'
import type { PayRequestDTO, PayResultVO } from '@/api/types/payment'

/** 发起支付 */
export function pay(orderNo: string, payType: number): Promise<PayResultVO> {
  return http.post(`/pay/${orderNo}`, { payType } as PayRequestDTO)
}

/** 查询支付结果 */
export function getPayResult(orderNo: string): Promise<PayResultVO> {
  return http.get(`/pay/${orderNo}/result`)
}
