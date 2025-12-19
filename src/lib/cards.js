import {COLOR_SUIT} from "./common.js";

export  class Card {
    constructor(suitCard,valueCard,isFace = false) {
        this.faceUp = isFace
        this.suit = suitCard
        this.value = valueCard
    }

    get suitValue(){
        return this.suit
    }

    get cardValue(){
        return this.value
    }
    get isCardFaceUp(){
        return this.faceUp
    }
    get color(){
        return COLOR_SUIT[this.suit]
    }
    flip(){
        this.faceUp = !this.faceUp
    }
}