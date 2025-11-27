

export type ZapInRequest = {
    token: string,
    
}
export type ZapOutRequest={

}
export type ZapRequest = ZapInRequest | ZapOutRequest;