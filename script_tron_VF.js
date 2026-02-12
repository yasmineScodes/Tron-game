document.addEventListener("DOMContentLoaded",myMain);
function myMain (){
    let intervalId=null;
    const canvas = document.getElementById("dessin");
    const ctx = canvas.getContext("2d");
    const cell = 10;
    const col = 80;
    const lig = 59;
    const touchesj1={ haut:"z",bas:"w",gauche:"q",droite:"d",saut:"e"};
    const touchesj2={haut:"m",bas:"k",gauche:"o",droite:";",saut:"l"};
    function configuration(inputId,joueurObj,action){
        $("#"+inputId).on("keydown",function(e){
            e.preventDefault();
            joueurObj[action]=e.key.toLowerCase();
            $(this).val(e.key.toUpperCase());
        });
    }
    //j1

    configuration("j1Haut",touchesj1,"haut");
    configuration("j1Bas",touchesj1,"bas");
    configuration("j1Gauche",touchesj1,"gauche");
    configuration("j1Droite",touchesj1,"droite");
    configuration("j1Saut",touchesj1,"saut");
    
    //j2

    configuration("j2Haut",touchesj2,"haut");
    configuration("j2Bas",touchesj2,"bas");
    configuration("j2Droite",touchesj2,"droite");
    configuration("j2Gauche",touchesj2,"gauche");
    configuration("j2Saut",touchesj2,"saut");
    const boutonconfig=document.getElementById("configbtn");
    boutonconfig.addEventListener("click", function(){
        $("#configDialog").dialog({
            modal:true,
            width:500,
            buttons:{
                "Fermer": function(){
                    $(this).dialog("close");
                }
            }
        });
    });

    const joueur1 = {
        x: 1,
        y: 28,
        saut:0,
        direction : "right",
        color:"blue",
        trail: [],
        queue:[],
        envie:true
    };
    const joueur2 = {
        x: 1,
        y: 30,
        saut:0,
        direction : "right",
        color:"red",
        trail:[],
        queue:[],
        envie:true
    };
    const score = {
        j1:0,
        j2:0,
        max:3
    };
    function affichescore(){
        document.getElementById("score").textContent="Joueur 1 : "+ 
        score.j1+ "__ Joueur 2 : "+score.j2;
    }
    function affichage(){
        ctx.fillStyle = 'beige'; 
        ctx.fillRect(0,0,canvas.width, canvas.height);
        
        trace(joueur1);
        trace(joueur2);
        
        tete(joueur1);
        tete(joueur2);

    }
    affichage();
    function resetmanche(gagnant){
        if (gagnant===1)score.j1++;
        else if (gagnant===2)score.j2++;
            affichescore();
            if (score.j1>=score.max || score.j2>=score.max){
                alert("partie terminée !! "+ (score.j1>=score.max ?"Joueur 1 gagne !" : "Joueur 2 gagne !"));
                clearInterval(intervalId);
                boutonStart.disabled=false;
                return;
            }
        joueur1.x=1 ; joueur1.y=28 ; joueur1.trail=[]; joueur1.queue=[];
        joueur1.direction="right"; joueur1.saut=0; joueur1.envie=true;
        joueur2.x=1 ; joueur2.y=30 ; joueur2.trail=[]; joueur2.queue=[];
        joueur2.direction="right"; joueur2.saut=0; joueur2.envie=true;
        affichage();
    }
    const boutonStart=document.getElementById("startbtn");
    boutonStart.disabled=false;

    boutonStart.addEventListener("click",function(){
        score.j1=0;
        score.j2=0;
        affichescore();
        resetmanche(0);
        boutonStart.disabled=true;
        if (intervalId) clearInterval(intervalId);
        intervalId=setInterval(gameLoop,100);
    });
    function tete(p){
        let px = toPixel(p.x);
        let py = toPixel(p.y);
        const r = cell / 2 ;

        ctx.beginPath();
        ctx.arc(px + r, py + r, r,0, 2*Math.PI);
        ctx.fillStyle = p.color;
        ctx.fill();
    }

    function toPixel(n){
        return n*cell;
    }
    function opposes(dir1,dir2){
        return (dir1==="right" && dir2=="left")||
        (dir1==="left" && dir2==="right")||
        (dir1==="up" && dir2==="down")||
        (dir1==="down" && dir2==="up");
    }
    function trace(p){
        ctx.fillStyle = p.color;
        for (let i = 0; i < p.trail.length; i++) {
            const t = p.trail[i];
            ctx.fillRect(toPixel(t.x), toPixel(t.y), cell, cell);
        }
    }
    
    function miseajour(p){
        if (!p.queue || p.queue.length===0)return ;
        while (p.queue.length>0){
            const next=p.queue.shift();
            if (!opposes(p.direction,next)){
                p.direction=next;
                break;
            }
        }
    }
    function gameLoop(){
        miseajour(joueur1);
        miseajour(joueur2);
        move(joueur1);
        move(joueur2);

        let manchefinie=false;
        let gagnant=0;
        
        if (collision(joueur1)|| collisionJoeur(joueur1,joueur2)){
            manchefinie=true;
            gagnant=2;
        }
        if (collision(joueur2)|| collisionJoeur(joueur2,joueur1)){
            if (manchefinie) gagnant=0;
            else{
                manchefinie=true;
                gagnant=1;
            }
        }
        if (manchefinie){
            resetmanche(gagnant);
            return;
        }
        affichage();
    }
    function move(p) {
        if (!p.envie)
          return;
        let pas=1;
        if (p.saut>0)pas=2;
           let nvx=p.x;
           let nvy=p.y;  
        switch (p.direction) {
            case "right":
                nvx+=pas;
                break;
            case "left":
                nvx-=pas;
                break;
            case "up":
                nvy-=pas;
                break;
            case "down":
                nvy+=pas;
                break; }

        p.trail.push({x: p.x, y: p.y});
        p.x = nvx;
        p.y = nvy;
        if (p.saut > 0) p.saut = 0;
        }
    function collision(p){
        if (p.x <0 || p.x >= col || p.y < 0|| p.y >= lig){
            return true;
        }
        for (let i=0;i<p.trail.length;i++){
            const t = p.trail[i];
            if (p.x === t.x && p.y === t.y){
                return true ;
            } 
        }
        return false;
    }
    function collisionJoeur(p1,p2){
        for (let i = 0;i<p2.trail.length;i++){
            const t = p2.trail[i];
            if (p1.x === t.x && p1.y === t.y){
                return true;
            }
        }
        return false;
    }

    document.addEventListener("keydown",function(e){
    //joueur1 
        if (e.key.toLowerCase()===touchesj1.saut)joueur1.saut=10;
        if (e.key.toLowerCase()===touchesj1.gauche)joueur1.queue.push("left");
        if (e.key.toLowerCase()===touchesj1.bas)joueur1.queue.push("down");
        if (e.key.toLowerCase()===touchesj1.droite)joueur1.queue.push("right");
        if (e.key.toLowerCase()===touchesj1.haut)joueur1.queue.push("up");
    //joueur2
        if (e.key.toLowerCase()===touchesj2.saut) joueur2.saut=10;
        if (e.key.toLowerCase()===touchesj2.gauche)joueur2.queue.push("left");
        if (e.key.toLowerCase()===touchesj2.bas)joueur2.queue.push("down");
        if (e.key.toLowerCase()===touchesj2.haut)joueur2.queue.push("up");
        if (e.key.toLowerCase()===touchesj2.droite)joueur2.queue.push("right");
    });
}
