import {CARD_SUiT, CARD_SUIT_COLOR} from "./common.js";
import {Card} from "./cards.js";
 import {shuffleArray} from "./utils.js";

export class Deck {


    constructor(){
        this.cards = [];
        this.drawPile = [];
        this.discardPile = [];
        this.createDeck();
        this.reset();
    }

    reset() {
        this.discardPile=[]
        this.drawPile = [...this.cards]
        this.shuffle()
    }
    shuffle(){
        shuffleArray(this.drawPile)
        console.log('drawPile',this.drawPile);
    }
    draw(){
        return this.drawPile.shift();
    }
    shuffleDiscard(){
        this.discardPile.forEach((card)=>{
            card?.flip();
            this.drawPile.push(card);
        });
        this.discardPile=[]
    }
    createDeck(){
        Object.values(CARD_SUiT).forEach((suit)=>{
            for (let i=1; i<=13;i++){
                this.cards.push(new Card(suit,i));
            }
        })
    }

}