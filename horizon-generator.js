// ========================
// 地平線メーカーM
// ========================

// 使用するクラフトアイテムのItemTemplateIdを指定
const templateId = new ItemTemplateId("ここにItemTemplateIdを入力");
const canvas = $.subNode("Canvas");

const itemSize = 4;
const spacing = 4;
const maxRadius = 64;
const minRadius = 0;

let currentPlayer = null;
let currentChunk = [];
let dx = 0, dz = 0;
let centerX = 0, centerZ = 0, y = 0;

let j = 0; // チャンク内インデックス
let timer = 0;
let building = false;

$.onInteract(player => {
    currentPlayer = player;

    // 初期化
    currentChunk = [];
    j = 0;
    timer = 0;
    building = true;

    const center = player.getPosition();
    centerX = Math.round(center.x);
    centerZ = Math.round(center.z);
    y = center.y - 0.005;

    dx = -maxRadius;
    dz = -maxRadius;

    // 最初のチャンクを作成
    fillNextChunk();
});

function fillNextChunk() {
    currentChunk = [];
    let count = 0;

    while (dx <= maxRadius && count < 512) {
        const distance = Math.sqrt(dx * dx + dz * dz);
        if (distance >= minRadius && distance <= maxRadius) {
            currentChunk.push({ x: centerX + dx, y, z: centerZ + dz });
            count++;
        }

        dz += itemSize;
        if (dz > maxRadius) {
            dz = -maxRadius;
            dx += itemSize;
        }
    }

    // dxがmaxを超えたらもう座標は残っていない
    if (currentChunk.length === 0) {
        building = false;
    }
}

$.onUpdate(deltaTime => {
    if (!currentPlayer || !building) return;

    timer += deltaTime;
    if (timer >= 0.125) { // 1秒間に8回
        timer = 0;

        if (j < currentChunk.length) {
            const pos = currentChunk[j];
            const rot = { x: 0, y: 0, z: 0 };
            const item = $.createItem(templateId, pos, rot);
            item.send("createdPlayer", currentPlayer);
            
            if(j % 7 === 0) {
            
                canvas.setEnabled(true);
            
            } else if (j % 7 === 4) {
            
                canvas.setEnabled(false);
            
            }
            
            j++;
            
        } else {
            // チャンク完了→次のチャンク作成
            fillNextChunk();
            j = 0;
            
            // もう新しいチャンクが無い場合は終了処理
            if (!building) {
                canvas.setEnabled(false); // 全部終わったら非表示
            }            
            
        }

    }
});
