import * as Phaser from 'phaser';
import {ASSET_KEYS, CARD_HEIGHT, CARD_WIDTH, SCENE_KEYS} from './common';
import {Solitaire} from "../lib/solitaire.js";

const deb=false;
const scale = 1;
const backframe = 52;
const suit ={
    C:0,
    D:13,
    H:26,
    S:39
}

const FoundationPile = {x:[440,530,620,710],y:5}
const DiscardPile= {x:100, y:5}
const DrawPile = {x:5, y:5}
const TablePile = {x:12 ,y:150}

export class GameScene extends Phaser.Scene {
    constructor() {
    super({ key: SCENE_KEYS.GAME });
  }
    preload() {
        // load assets
        this.load.spritesheet(ASSET_KEYS.CARDS,'public/cards.png',{
            frameWidth: CARD_WIDTH,
            frameHeight: CARD_HEIGHT
        });
    }
   create() {
      this.solitaire = new Solitaire();
      this.solitaire.newGame();

      this.createDrawPile();
      this.createDiscardPile();
      this.createFoundationPile();
      this.createTableBases();
      this.createDragEvents();
      this.createDropZones();
       console.log(this.foundationPileCards);
      //this.add.image(0,0, ASSET_KEYS.CARDS,backframe).setOrigin(0);
  }

  createDrawPile(){
      //this.drawCardBoxLocation(DrawPile.x, DrawPile.y);
      this.drawPileCards=[];
      for (let i =0; i <3; i++){
          this.drawPileCards.push(this.createCard(DrawPile.x + i * 5, DrawPile.y,false))
      }

      const drawZone = this.add.zone(0,0,CARD_WIDTH*scale+20,CARD_HEIGHT*scale+12).setOrigin(0).setInteractive();
      drawZone.on(Phaser.Input.Events.POINTER_DOWN,()=>{
          console.log(this.solitaire.drawPile.length,this.solitaire.discardPile.length)
          if(!this.solitaire.drawPile.length && !this.solitaire.discardPile.length){
              return;
          }

          if(!this.solitaire.drawPile.length){
              this.solitaire.shufflePile();
              this.discardPileCards.forEach((card)=>{card.setVisible(false)});
            this.showCardsInDrawPile();
            return;
          }

          this.solitaire.drawCard();
          this.showCardsInDrawPile();

          this.discardPileCards[0].setFrame(this.discardPileCards[1].frame).setVisible(this.discardPileCards[1].visible);
          const card = this.solitaire.discardPile[this.solitaire.discardPile.length -1];
          this.discardPileCards[1].setFrame(this.getCardFrame(card)).setVisible(true);
      })
      if(deb){
          this.add.rectangle(drawZone.x,drawZone.y,drawZone.width,drawZone.height,0xf00,0.5).setOrigin(0,0);
      }
  }
  drawCardBoxLocation(x, y){
      this.add.rectangle(x, y, CARD_WIDTH,CARD_HEIGHT).setOrigin(0).setStrokeStyle(2,0x000,0.5);
  }
  createCard(x, y,draggable = false,cardIndex= null,pileIndex= null){
      return this.add.image(x,y,ASSET_KEYS.CARDS,backframe).setOrigin(0).setScale(scale).setInteractive({
          draggable:draggable,
      }).setData({
          x,
          y,
          cardIndex,
          pileIndex
      })
  }

  createDiscardPile(){
       this.drawCardBoxLocation(DiscardPile.x, DiscardPile.y);
       this.discardPileCards =[];
       const botCard = this.createCard(DiscardPile.x, DiscardPile.y,true).setVisible(false);
       const topCard = this.createCard(DiscardPile.x, DiscardPile.y, true).setVisible(false);
       this.discardPileCards.push(botCard,topCard);
  }
  createFoundationPile(){
        this.foundationPileCards =[];

        FoundationPile.x.forEach((x)=>{
            this.drawCardBoxLocation(x,FoundationPile.y);
            const card = this.createCard(x, FoundationPile.y,false).setVisible(false);
            this.foundationPileCards.push(card);
        })
  };

  createTableBases(){
      this.tableContainers=[];
      console.log(this.solitaire.table)
      this.solitaire.table.forEach((pile,pileIndex)=>{
          const x = TablePile.x + pileIndex * 115;
          let TB = this.add.container(x,TablePile.y,[])
          this.tableContainers.push(TB);
          pile.forEach((card,cardIndex)=>{
              const cardGameObject = this.createCard(0, cardIndex * 20,false, cardIndex, pileIndex);
              TB.add(cardGameObject);
              if(card.faceUp){
                  this.input.setDraggable(cardGameObject);
                  cardGameObject.setFrame(this.getCardFrame(card))
              }
          })
      })
  }
  createDragEvents(){
      this.createDragStartEventListener();
      this.createDragEventListener();
      this.createDragEndEventListener();
      this.createDropEventListener();
  }
  createDragStartEventListener(){
      this.input.on(Phaser.Input.Events.DRAG_START, (ptr,gameObj) => {
         gameObj.setData({x:gameObj.x, y:gameObj.y});
          const tablePileIndex = gameObj.getData('pileIndex');
          if(tablePileIndex !== null&&tablePileIndex !== undefined){
              this.tableContainers[tablePileIndex]?.setDepth(2);
          }else {
              gameObj.setDepth(2);
          }
          gameObj.setAlpha(0.8);
      })
  }

  createDragEventListener(){
      this.input.on(Phaser.Input.Events.DRAG, (ptr,gameObj, dragX,dragY) => {
          gameObj.setPosition(dragX, dragY);

          const tableIndex = gameObj.getData('pileIndex');
          const cardIndex = gameObj.getData('cardIndex');
          if(tableIndex!==null&&tableIndex!==undefined){
              const numberOfCardsToMove = this.getNumberOfCards(tableIndex,cardIndex);
              for(let i =1;i<=numberOfCardsToMove;i++){
                  this.tableContainers[tableIndex].getAt(cardIndex+i).setPosition(dragX, dragY + 20 * i)
              }
          }
      })
  }

  createDragEndEventListener(){
      this.input.on(Phaser.Input.Events.DRAG_END, (ptr,gameObj) => {
          const tableIndex = gameObj.getData('pileIndex');
          if (tableIndex !== null && tableIndex !== undefined) {
              this.tableContainers[tableIndex].setDepth(0);
          } else {
              gameObj.setDepth(0);
          }

          if (gameObj.active){
              gameObj.setAlpha(1);
              gameObj.setPosition(gameObj.getData('x'), gameObj.getData('y'));

              const cardIndex = gameObj.getData('cardIndex');
              if (tableIndex !== null && tableIndex !== undefined) {
                  const numberOfCardsToMove = this.getNumberOfCards(tableIndex, cardIndex);
                  for (let i = 1; i <= numberOfCardsToMove; i++) {
                      const card2move = this.tableContainers[tableIndex].getAt(cardIndex + i)
                      card2move.setPosition(card2move.getData('x'), card2move.getData('y'));
                  }
              }
          }
      })
  }
  getNumberOfCards(tableIndex=null,cardIndex){
       if(tableIndex!==null){
           const lastCardIndex =this.tableContainers[tableIndex].length-1;
           return lastCardIndex - cardIndex;
       }
      return 0;
  }
  createDropZones() {
      let zone = this.add.zone(440, 5, 350, 110).setOrigin(0).setRectangleDropZone(350, 110).setData({
          zoneType: "FOUNDATION"
      })
      if(deb){
          this.add.rectangle(zone.x, zone.y, zone.width, zone.height,'#000',0.2).setOrigin(0);
      }

      for (let i=0;i<7;i++){
           zone = this.add.zone(4+i*115,TablePile.y,CARD_WIDTH+20,500).setOrigin(0).setRectangleDropZone(270, 500).setData({
              zoneType: "TABLE",
              tableIndex:i
          }).setDepth(-1);
          if(deb){
              this.add.rectangle(zone.x, zone.y, zone.width, zone.height,'#000',0.2).setOrigin(0);
          }
      }
  }
    createDropEventListener(){
      this.input.on(Phaser.Input.Events.DROP,(pointer,gameObj,dropZone)=>{
          const zoneType = dropZone.getData('zoneType');
          if (zoneType==="FOUNDATION"){
              this.handleMoveToFound(gameObj);
              return;
          }
          const tableIndex = dropZone.getData('tableIndex');
          this.handleMoveToTable(gameObj,tableIndex);
      })
    }

    handleMoveToFound(gameObj){
        let isValid = false;
        let isCardFromDiscard = false;

        const pileIndex = gameObj.getData('pileIndex');
        if(pileIndex===null||pileIndex === undefined){
            isValid=this.solitaire.playDiscardToFoundation()
            isCardFromDiscard = true;
        }else{
            isValid= this.solitaire.moveToFoundation(pileIndex);
        }

        if(!isValid){
            return;
        }

        if(isCardFromDiscard){
            this.updateCardsInDiscard()
        }else{
            this.handleOpenNewTableCard(pileIndex)
            gameObj.destroy()
        }
        this.updateCardsInFoundation()
    }
    handleMoveToTable(gameObj,tableIndex){
        let isValid = false;
        let isCardFromDiscard = false;

        const targetPileSize = this.tableContainers[tableIndex].length

        const pileIndex = gameObj.getData('pileIndex');
        const cardIndex = gameObj.getData('cardIndex');
        if(pileIndex == null){
            isValid=this.solitaire.playDiscardToTable(tableIndex)
            isCardFromDiscard = true;
        }else{
            isValid= this.solitaire.moveToTable(pileIndex,cardIndex,tableIndex);
        }

        if(!isValid){
            return;
        }
        if(isCardFromDiscard){
            const card = this.createCard(0, targetPileSize*20,true,targetPileSize,tableIndex);
            card.setFrame(gameObj.frame);
            this.tableContainers[tableIndex].add(card);
            this.updateCardsInDiscard();
            return;
        }

         const cardsToMove = this.getNumberOfCards(pileIndex,cardIndex);
         for (let i = 0; i <= cardsToMove; i++) {
             const cardGameObj = this.tableContainers[pileIndex].getAt(cardIndex);
             this.tableContainers[pileIndex].removeAt(cardIndex);
             this.tableContainers[tableIndex].add(cardGameObj);
             const newCarIndex=targetPileSize + i;
             cardGameObj.setData({
                x:0,
                y: newCarIndex * 20,
                cardIndex:newCarIndex,
                pileIndex:tableIndex
             })
         }

        this.tableContainers[pileIndex].setDepth(0);
        this.handleOpenNewTableCard(pileIndex)
    }
    updateCardsInDiscard(){
      this.discardPileCards[1].setFrame(this.discardPileCards[0].frame).setVisible(this.discardPileCards[0].visible)
      this.discardPileCards[0].setVisible(false)
    }
    handleOpenNewTableCard(tableIndex){
        const flipTableCard = this.solitaire.openTableCard(tableIndex);
        if(flipTableCard){
            const tablePile = this.solitaire.table[tableIndex];
            const tableCard = tablePile[tablePile.length -1];
            const cardGameObject = this.tableContainers[tableIndex].getAt(tablePile.length - 1);
            cardGameObject.setFrame(this.getCardFrame(tableCard))
            this.input.setDraggable(cardGameObject);
        }
    }
    updateCardsInFoundation(){
        this.solitaire.foundationPiles.forEach((pile,pileIndex) => {
            if(pile?.value === 0||pile?.currentValue ===0){
                return;
            }
            console.log(this.foundationPileCards);
            this.foundationPileCards[pileIndex].setVisible(true).setFrame(this.getCardFrame(pile))
        })
    }
    showCardsInDrawPile(){
      const numberOfCardsToShow = Math.min(this.solitaire.drawPile.length,3);
      this.drawPileCards.forEach((card,cardIndex)=>{
          const showCard = cardIndex < numberOfCardsToShow;
          card.setVisible(showCard);
      })
    }
    getCardFrame(data){
      console.log(data);
      return suit[data.suit] + (data?.value??data?.currentValue) - 1;
    }
}


