// ============================================================
// 支付模块类型
// 支付方式: 1-支付宝 2-微信支付
// 支付状态: 0-待支付 1-成功 2-失败 3-已退款
// ============================================================

/** 发起支付 */
export interface PayRequestDTO {
  payType: number // 1-支付宝 2-微信
}

/** 支付结果 */
export interface PayResultVO {
  payNo: string
  orderNo: string
  payAmount: number
  status: number // 0-待支付 1-成功 2-失败 3-已退款
  payTime: string // date-time
}
