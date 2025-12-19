export class Foundation{
    constructor(suitCard) {
        this.suit = suitCard;
        this.currentValue =0;
    }
    reset() {
        this.currentValue = 0;
    }
    addCard(){
        if(this.currentValue === 13){
            return;
        }
        this.currentValue+=1;
    }
}