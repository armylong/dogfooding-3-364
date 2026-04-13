/**
 * Renderer.js - 渲染器模块
 *
 * 职责：
 * - 负责所有 Canvas 绘制操作
 * - 渲染蛇、食物、分数、游戏界面
 * - 处理不同游戏状态的界面显示
 */

import { Snake } from './Snake.js';
import { Food } from './Food.js';

// 颜色配置
const COLORS = {
    BACKGROUND: '#1a1a2e',    // 深色背景
    GRID: '#16213e',          // 网格线颜色
    SNAKE_HEAD: '#2e7d32',    // 蛇头 - 深绿色
    SNAKE_BODY: '#81c784',    // 蛇身 - 浅绿色
    FOOD: '#e53935',          // 食物 - 红色
    TEXT: '#ffffff',          // 文字 - 白色
    TEXT_SHADOW: '#000000',   // 文字阴影
    OVERLAY: 'rgba(0, 0, 0, 0.7)'  // 遮罩层
};

export class Renderer {
    constructor(ctx, gridSize) {
        this.ctx = ctx;
        this.gridSize = gridSize;
        this.canvas = ctx.canvas;
    }

    /**
     * 清空画布
     */
    clear() {
        this.ctx.fillStyle = COLORS.BACKGROUND;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格线（可选，增加视觉效果）
        this.drawGrid();
    }

    /**
     * 绘制网格线
     */
    drawGrid() {
        this.ctx.strokeStyle = COLORS.GRID;
        this.ctx.lineWidth = 0.5;

        const cols = this.canvas.width / this.gridSize;
        const rows = this.canvas.height / this.gridSize;

        this.ctx.beginPath();

        // 垂直线
        for (let i = 0; i <= cols; i++) {
            const x = i * this.gridSize;
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
        }

        // 水平线
        for (let i = 0; i <= rows; i++) {
            const y = i * this.gridSize;
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
        }

        this.ctx.stroke();
    }

    /**
     * 渲染蛇
     * @param {Array} body - 蛇身体数组
     */
    renderSnake(body) {
        if (!body || body.length === 0) return;

        body.forEach((segment, index) => {
            const isHead = index === 0;
            const color = isHead ? COLORS.SNAKE_HEAD : COLORS.SNAKE_BODY;

            this.drawCell(segment.x, segment.y, color, isHead);
        });
    }

    /**
     * 渲染食物
     * @param {Object} position - 食物位置 {x, y}
     */
    renderFood(position) {
        if (!position || position.x < 0 || position.y < 0) return;

        const x = position.x * this.gridSize;
        const y = position.y * this.gridSize;
        const size = this.gridSize - 2; // 稍微小一点，留出间隙

        // 绘制圆形食物
        const centerX = x + this.gridSize / 2;
        const centerY = y + this.gridSize / 2;
        const radius = size / 2;

        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = COLORS.FOOD;
        this.ctx.fill();

        // 添加高光效果
        this.ctx.beginPath();
        this.ctx.arc(centerX - 2, centerY - 2, radius / 3, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fill();
    }

    /**
     * 绘制单个格子
     */
    drawCell(x, y, color, isHead = false) {
        const padding = 1;
        const drawX = x * this.gridSize + padding;
        const drawY = y * this.gridSize + padding;
        const size = this.gridSize - padding * 2;

        // 绘制圆角矩形
        this.ctx.fillStyle = color;
        this.roundRect(drawX, drawY, size, size, 4);

        // 蛇头添加眼睛
        if (isHead) {
            this.drawEyes(x, y);
        }
    }

    /**
     * 绘制圆角矩形
     */
    roundRect(x, y, width, height, radius) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
        this.ctx.fill();
    }

    /**
     * 绘制蛇头眼睛
     */
    drawEyes(headX, headY) {
        const eyeSize = 3;
        const eyeOffset = 5;

        this.ctx.fillStyle = '#ffffff';

        // 左眼
        this.ctx.beginPath();
        this.ctx.arc(
            headX * this.gridSize + eyeOffset,
            headY * this.gridSize + eyeOffset,
            eyeSize, 0, Math.PI * 2
        );
        this.ctx.fill();

        // 右眼
        this.ctx.beginPath();
        this.ctx.arc(
            headX * this.gridSize + this.gridSize - eyeOffset,
            headY * this.gridSize + eyeOffset,
            eyeSize, 0, Math.PI * 2
        );
        this.ctx.fill();
    }

    /**
     * 渲染分数
     * @param {number} score - 当前分数
     */
    renderScore(score) {
        this.ctx.font = 'bold 24px Arial, sans-serif';
        this.ctx.fillStyle = COLORS.TEXT;
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'top';

        // 文字阴影
        this.ctx.shadowColor = COLORS.TEXT_SHADOW;
        this.ctx.shadowBlur = 4;
        this.ctx.shadowOffsetX = 2;
        this.ctx.shadowOffsetY = 2;

        this.ctx.fillText(`分数: ${score}`, 20, 20);

        // 重置阴影
        this.ctx.shadowColor = 'transparent';
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
    }

    /**
     * 渲染开始界面
     */
    renderStartScreen() {
        this.clear();

        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        // 绘制遮罩
        this.ctx.fillStyle = COLORS.OVERLAY;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 标题
        this.ctx.font = 'bold 48px Arial, sans-serif';
        this.ctx.fillStyle = COLORS.TEXT;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        this.ctx.shadowColor = COLORS.TEXT_SHADOW;
        this.ctx.shadowBlur = 10;
        this.ctx.shadowOffsetX = 3;
        this.ctx.shadowOffsetY = 3;

        this.ctx.fillText('贪吃蛇', centerX, centerY - 60);

        // 提示文字
        this.ctx.font = '24px Arial, sans-serif';
        this.ctx.fillText('按空格键开始游戏', centerX, centerY + 20);

        // 操作说明
        this.ctx.font = '16px Arial, sans-serif';
        this.ctx.fillStyle = '#aaaaaa';
        this.ctx.fillText('使用方向键控制蛇的移动', centerX, centerY + 70);

        // 重置阴影
        this.ctx.shadowColor = 'transparent';
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
    }

    /**
     * 渲染游戏结束界面
     * @param {number} finalScore - 最终分数
     */
    renderGameOver(finalScore) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        // 绘制遮罩
        this.ctx.fillStyle = COLORS.OVERLAY;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 游戏结束标题
        this.ctx.font = 'bold 48px Arial, sans-serif';
        this.ctx.fillStyle = COLORS.FOOD;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        this.ctx.shadowColor = COLORS.TEXT_SHADOW;
        this.ctx.shadowBlur = 10;
        this.ctx.shadowOffsetX = 3;
        this.ctx.shadowOffsetY = 3;

        this.ctx.fillText('游戏结束', centerX, centerY - 60);

        // 最终分数
        this.ctx.font = '32px Arial, sans-serif';
        this.ctx.fillStyle = COLORS.TEXT;
        this.ctx.fillText(`最终分数: ${finalScore}`, centerX, centerY + 10);

        // 重新开始提示
        this.ctx.font = '20px Arial, sans-serif';
        this.ctx.fillStyle = '#aaaaaa';
        this.ctx.fillText('按空格键重新开始', centerX, centerY + 70);

        // 重置阴影
        this.ctx.shadowColor = 'transparent';
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
    }
}
