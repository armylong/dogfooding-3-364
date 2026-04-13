/**
 * Food.js - 食物模块
 * 
 * 职责：
 * - 管理食物的位置
 * - 随机生成食物位置
 * - 确保食物不生成在蛇身上
 */

// 食物颜色
const FOOD_COLOR = '#e53935';  // 红色

export class Food {
    constructor(cols, rows) {
        this.cols = cols;
        this.rows = rows;
        this.position = { x: 0, y: 0 };
    }
    
    /**
     * 更新边界（窗口大小变化时调用）
     */
    updateBounds(cols, rows) {
        this.cols = cols;
        this.rows = rows;
    }
    
    /**
     * 生成新的食物位置
     * @param {Array} snakeBody - 蛇的身体数组，用于避免生成在蛇身上
     * @returns {Object} 食物位置 {x, y}
     */
    generate(snakeBody) {
        const availablePositions = this.getAvailablePositions(snakeBody);
        
        // 如果没有可用位置（蛇占满整个屏幕），返回特殊值
        if (availablePositions.length === 0) {
            this.position = { x: -1, y: -1 };
            return this.position;
        }
        
        // 随机选择一个可用位置
        const randomIndex = Math.floor(Math.random() * availablePositions.length);
        this.position = availablePositions[randomIndex];
        
        return this.position;
    }
    
    /**
     * 获取所有可用的位置（不在蛇身上的位置）
     */
    getAvailablePositions(snakeBody) {
        const available = [];
        
        // 创建蛇身位置的快速查找集合
        const snakePositions = new Set(
            snakeBody.map(segment => `${segment.x},${segment.y}`)
        );
        
        // 遍历所有网格位置
        for (let x = 0; x < this.cols; x++) {
            for (let y = 0; y < this.rows; y++) {
                const posKey = `${x},${y}`;
                // 如果位置不在蛇身上，则可用
                if (!snakePositions.has(posKey)) {
                    available.push({ x, y });
                }
            }
        }
        
        return available;
    }
    
    /**
     * 获取当前食物位置
     */
    getPosition() {
        return this.position;
    }
    
    /**
     * 设置食物位置（用于测试或特殊场景）
     */
    setPosition(x, y) {
        if (x >= 0 && x < this.cols && y >= 0 && y < this.rows) {
            this.position = { x, y };
            return true;
        }
        return false;
    }
    
    /**
     * 获取食物颜色
     */
    static getColor() {
        return FOOD_COLOR;
    }
}
