import {Deck} from "./deck.js";
import {Foundation} from "./foundation.js";
import {CARD_SUiT} from "./common.js";

export class Solitaire {

    constructor() {
        this.deck = new Deck();
        this.foundations = {
            [CARD_SUiT.CLUB]: new Foundation(CARD_SUiT.CLUB),
            [CARD_SUiT.DIAMOND]: new Foundation(CARD_SUiT.DIAMOND),
            [CARD_SUiT.SPADE]: new Foundation(CARD_SUiT.SPADE),
            [CARD_SUiT.HEART]: new Foundation(CARD_SUiT.HEART)
        }
        this.table =  new Array(7).fill().map(() => []);
        console.log('table init',this.table)
    }

    get drawPile(){
        return this.deck.drawPile;
    }
    get discardPile(){
        return this.deck.discardPile;
    }

    get foundationPiles(){
        return Object.values(this.foundations);
    }

    get wonGame(){
        let isWon=0;

        this.foundationPiles.forEach(pile => {
            isWon= isWon + +(pile===13)
        })

        return isWon === this.foundationPiles.length
    }

    newGame(){
       this.deck.reset();
       this.table = new Array(7).fill().map(() => []);
       this.foundations[CARD_SUiT.CLUB].reset();
        this.foundations[CARD_SUiT.HEART].reset();
        this.foundations[CARD_SUiT.DIAMOND].reset();
        this.foundations[CARD_SUiT.SPADE].reset();
        let test=0;
        for (let i = 0; i < 7; i += 1) {
            for (let j = i; j < 7; j += 1) {
                const card = this.deck.draw();
                if(j===i){
                   card.flip();
                }
                this.table[j].push(card);
                test++;
            }
        }
        console.log('table',test,this.table)
    }
    drawCard(){
        const card = this.deck.draw();
        if(card === undefined){
            return false;
        }
        card.flip();
        this.deck.discardPile.push(card);
        return true;
    }
    shufflePile(){
        if(this.deck.drawPile.length){
            return false;
        }

        this.deck.shuffleDiscard();
        return true;
    }
    playDiscardToFoundation(){
       const card = this.deck.discardPile[this.deck.discardPile.length-1];
       if(!card){
           return false
       }
       if(!this.isValidToFound(card)){
           return false;
       }

       this.addCardToFoundation(card);
       this.deck.discardPile.pop();

       return true;
    }
    playDiscardToTable(targetTableIndex){
        const card = this.deck.discardPile[this.deck.discardPile.length-1];
        if(!card){
            return false
        }

        const targetPile = this.table[targetTableIndex]
        if(targetPile===undefined){
            return false;
        }
        if(!this.isValidToTable(card,targetPile)){
            return false;
        }
        this.table[targetTableIndex].push(card);
        this.deck.discardPile.pop();

        return true;
    }
    moveToFoundation(targetFoundIndex){
        const targetPile = this.table[targetFoundIndex]
        if(targetPile===undefined){
            return false;
        }
        const card = targetPile[targetPile.length-1];
        if(!card){
            return false
        }

        if(!this.isValidToFound(card)){
            return false;
        }
        this.addCardToFoundation(card);
        targetPile.pop();

        return true;
    }
    moveToTable(init,cardIndex,targetTableIndex){
        const initPile = this.table[init];
        const targetPile = this.table[targetTableIndex]
        if(initPile===undefined||targetPile===undefined){
            return false;
        }

        const card = initPile[cardIndex];
        if(card === undefined){
            return false;
        }

        if(!card.faceUp){
            return false;
        }
        if(!this.isValidToTable(card,targetPile)){
            return false;
        }
        const cardsToMove = initPile.splice(cardIndex);
        cardsToMove.forEach(card=>{targetPile.push(card)});

        return true;
    }

    openTableCard(targetTableIndex){
        const targetPile = this.table[targetTableIndex]
        if(targetPile===undefined){
            return false;
        }
        const card = targetPile[targetPile.length-1];
        if(!card){
            return false
        }

        if(card.isFaceUp){
            return false;
        }
        card.flip();
        return true;

    }

    addCardToFoundation(card){
        let foundPile;
        switch (card.suit){
            case CARD_SUiT.CLUB:
                foundPile =this.foundations[CARD_SUiT.CLUB];
                break;
            case CARD_SUiT.DIAMOND:
                foundPile =this.foundations[CARD_SUiT.DIAMOND];
                break;
            case CARD_SUiT.HEART:
                foundPile =this.foundations[CARD_SUiT.HEART];
                break;
            case CARD_SUiT.SPADE:
                foundPile =this.foundations[CARD_SUiT.SPADE];
                break;
            default:
                break;
        }
        foundPile.addCard();
    }


    isValidToFound(card){
        let foundPile;
        switch (card.suit){
            case CARD_SUiT.CLUB:
                foundPile =this.foundations[CARD_SUiT.CLUB];
                break;
            case CARD_SUiT.DIAMOND:
                foundPile =this.foundations[CARD_SUiT.DIAMOND];
                break;
            case CARD_SUiT.HEART:
                foundPile =this.foundations[CARD_SUiT.HEART];
                break;
            case CARD_SUiT.SPADE:
                foundPile =this.foundations[CARD_SUiT.SPADE];
                break;
            default:
                break;
        }
        return card.value === foundPile.currentValue + 1;
    }
    isValidToTable(card,tablePile){

        if(tablePile.length ===0){
            return  card.value === 13;
        }
        const lastCard = tablePile[tablePile.length-1];

        if(lastCard.value===1){
            return false;
        }

        if(lastCard.color === card.color || lastCard.value!==card.value+1){
            return false;
        }
        return true;
    }
}