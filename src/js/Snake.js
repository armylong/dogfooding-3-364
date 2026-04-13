/**
 * Snake.js - 蛇模块
 * 
 * 职责：
 * - 管理蛇的身体、位置、方向
 * - 处理蛇的移动逻辑
 * - 检测碰撞（撞墙、撞自己）
 * - 处理蛇的生长
 */

// 颜色配置
const COLORS = {
    HEAD: '#2e7d32',  // 深绿色 - 蛇头
    BODY: '#81c784'   // 浅绿色 - 蛇身
};

// 初始方向（向右）
const INITIAL_DIRECTION = { x: 1, y: 0 };

export class Snake {
    constructor(cols, rows) {
        this.cols = cols;
        this.rows = rows;
        this.reset();
    }
    
    /**
     * 重置蛇到初始状态
     */
    reset() {
        // 计算初始位置（画布中央）
        const centerX = Math.floor(this.cols / 2);
        const centerY = Math.floor(this.rows / 2);
        
        // 初始化蛇身，长度为3，水平排列，头部在右
        this.body = [
            { x: centerX, y: centerY },         // 蛇头
            { x: centerX - 1, y: centerY },     // 第一节身体
            { x: centerX - 2, y: centerY }      // 第二节身体
        ];
        
        this.direction = { ...INITIAL_DIRECTION };
        this.nextDirection = { ...INITIAL_DIRECTION };
        this.growing = false;
    }
    
    /**
     * 更新边界（窗口大小变化时调用）
     */
    updateBounds(cols, rows) {
        this.cols = cols;
        this.rows = rows;
        
        // 检查蛇是否超出新边界，如果超出则调整位置
        this.body = this.body.map(segment => ({
            x: Math.min(segment.x, this.cols - 1),
            y: Math.min(segment.y, this.rows - 1)
        }));
    }
    
    /**
     * 设置移动方向
     * @param {Object} newDirection - 新方向 {x, y}
     * @returns {boolean} 是否成功设置方向
     */
    setDirection(newDirection) {
        // 防止反向移动（不能直接掉头）
        const isOpposite = 
            (newDirection.x !== 0 && newDirection.x === -this.nextDirection.x) ||
            (newDirection.y !== 0 && newDirection.y === -this.nextDirection.y);
        
        if (!isOpposite) {
            this.nextDirection = { ...newDirection };
            return true;
        }
        return false;
    }
    
    /**
     * 移动蛇
     * @returns {Object} 移动结果 {success: boolean}
     */
    move() {
        // 应用下一个方向
        this.direction = { ...this.nextDirection };
        
        // 计算新头部位置
        const head = this.getHead();
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };
        
        // 检查是否撞墙
        if (this.isOutOfBounds(newHead)) {
            return { success: false, reason: 'wall' };
        }
        
        // 检查是否撞到自己（不包括尾部，因为尾部会移动）
        if (this.isSelfCollision(newHead)) {
            return { success: false, reason: 'self' };
        }
        
        // 移动蛇身
        this.body.unshift(newHead);
        
        // 如果没有在生长，移除尾部
        if (!this.growing) {
            this.body.pop();
        } else {
            this.growing = false;
        }
        
        return { success: true };
    }
    
    /**
     * 检查是否超出边界
     */
    isOutOfBounds(position) {
        return (
            position.x < 0 ||
            position.x >= this.cols ||
            position.y < 0 ||
            position.y >= this.rows
        );
    }
    
    /**
     * 检查是否撞到自己
     */
    isSelfCollision(position) {
        // 检查新头部位置是否与身体任何部分重合
        return this.body.some(segment => 
            segment.x === position.x && segment.y === position.y
        );
    }
    
    /**
     * 让蛇生长（吃到食物时调用）
     */
    grow() {
        this.growing = true;
    }
    
    /**
     * 获取蛇头位置
     */
    getHead() {
        return this.body[0];
    }
    
    /**
     * 获取蛇的整个身体
     */
    getBody() {
        return this.body;
    }
    
    /**
     * 获取蛇的长度
     */
    getLength() {
        return this.body.length;
    }
    
    /**
     * 获取颜色配置
     */
    static getColors() {
        return COLORS;
    }
}
