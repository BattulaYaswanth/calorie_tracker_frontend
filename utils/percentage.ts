export function percentage(totalConf:number,length:number):number{
    if (length === 0) return 0;

    return totalConf / length;
}