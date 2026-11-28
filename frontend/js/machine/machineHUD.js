// Render the machine prediction on the WEBGL overlay.
function drawMachineHUD(p, hud, machineSupport, machineRefute) {
        hud.clear();

        hud.textAlign(p.CENTER);
        hud.textFont("monospace");
        hud.noStroke();

        hud.fill(170, 205, 225);
        hud.textSize(18);
        hud.text("MACHINE MIRROR", 320, 34);

        hud.fill(100, 155, 180);
        hud.textSize(13);
        hud.text("EVIDENCE ANALYSIS", 320, 420);

        hud.fill(195, 230, 245);
        hud.textSize(15);

        hud.text(
            `SUPPORTS ${machineSupport}%  |  REFUTES ${machineRefute}%`,
            320,
            450
        );

        p.push();

        p.resetMatrix();
        p.noStroke();

        // Render HUD as a texture on a WEBGL plane
        p.texture(hud);
        p.translate(0, 0, 250);
        p.plane(p.width, p.height);

        p.pop();
    
}
