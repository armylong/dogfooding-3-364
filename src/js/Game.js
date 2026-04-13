/**
 * Game.js - 游戏核心控制模块
 * 
 * 职责：
 * - 管理游戏状态（开始、进行中、结束）
 * - 协调蛇、食物、渲染器、输入处理器之间的交互
 * - 控制游戏主循环
 * - 处理得分逻辑
 */

import { Snake } from './Snake.js';
import { Food } from './Food.js';
import { Renderer } from './Renderer.js';
import { InputHandler } from './InputHandler.js';

// 游戏状态枚举
export const GameState = {
    START_SCREEN: 'start_screen',
    PLAYING: 'playing',
    GAME_OVER: 'game_over'
};

// 游戏配置常量
export const CONFIG = {
    GRID_SIZE: 20,        // 每格像素大小
    MOVE_INTERVAL: 150,   // 移动间隔（毫秒）
    INITIAL_SNAKE_LENGTH: 3  // 蛇初始长度
};

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // 计算网格行列数
        this.cols = Math.floor(window.innerWidth / CONFIG.GRID_SIZE);
        this.rows = Math.floor(window.innerHeight / CONFIG.GRID_SIZE);
        
        // 设置画布实际大小（对齐到网格）
        this.canvas.width = this.cols * CONFIG.GRID_SIZE;
        this.canvas.height = this.rows * CONFIG.GRID_SIZE;
        
        // 初始化游戏组件
        this.snake = new Snake(this.cols, this.rows);
        this.food = new Food(this.cols, this.rows);
        this.renderer = new Renderer(this.ctx, CONFIG.GRID_SIZE);
        this.inputHandler = new InputHandler();
        
        // 游戏状态
        this.state = GameState.START_SCREEN;
        this.score = 0;
        this.lastMoveTime = 0;
        this.animationId = null;
        
        // 绑定方法
        this.gameLoop = this.gameLoop.bind(this);
        this.handleKeyPress = this.handleKeyPress.bind(this);
        
        // 生成第一个食物（确保不在蛇身上）
        this.food.generate(this.snake.getBody());
        
        // 监听窗口大小变化
        window.addEventListener('resize', () => this.handleResize());
    }
    
    /**
     * 处理窗口大小变化
     */
    handleResize() {
        const newCols = Math.floor(window.innerWidth / CONFIG.GRID_SIZE);
        const newRows = Math.floor(window.innerHeight / CONFIG.GRID_SIZE);
        
        // 只有网格大小变化时才更新
        if (newCols !== this.cols || newRows !== this.rows) {
            this.cols = newCols;
            this.rows = newRows;
            this.canvas.width = this.cols * CONFIG.GRID_SIZE;
            this.canvas.height = this.rows * CONFIG.GRID_SIZE;
            
            // 更新蛇和食物的边界
            this.snake.updateBounds(this.cols, this.rows);
            this.food.updateBounds(this.cols, this.rows);
            
            // 如果食物超出边界，重新生成
            const foodPos = this.food.getPosition();
            if (foodPos.x >= this.cols || foodPos.y >= this.rows) {
                this.food.generate(this.snake.getBody());
            }
        }
    }
    
    /**
     * 初始化游戏
     */
    init() {
        this.inputHandler.subscribe(this.handleKeyPress);
        this.renderer.renderStartScreen();
    }
    
    /**
     * 处理键盘输入
     */
    handleKeyPress(key) {
        switch (this.state) {
            case GameState.START_SCREEN:
                if (key === ' ') {
                    this.start();
                }
                break;
                
            case GameState.PLAYING:
                this.handleGameInput(key);
                break;
                
            case GameState.GAME_OVER:
                this.handleGameInput(key);
                if (key === ' ') {
                    this.restart();
                }
                break;
        }
    }
    
    /**
     * 处理游戏进行中的输入
     */
    handleGameInput(key) {
        const directionMap = {
            'ArrowUp': { x: 0, y: -1 },
            'ArrowDown': { x: 0, y: 1 },
            'ArrowLeft': { x: -1, y: 0 },
            'ArrowRight': { x: 1, y: 0 }
        };
        
        if (directionMap[key]) {
            this.snake.setDirection(directionMap[key]);
            this.snake.move();
            this.render();
        }
    }
    
    /**
     * 开始游戏
     */
    start() {
        this.state = GameState.PLAYING;
        this.score = 0;
        this.lastMoveTime = performance.now();
        this.gameLoop();
    }
    
    /**
     * 重新开始游戏
     */
    restart() {
        // 重置游戏组件
        this.snake.reset();
        this.food.generate(this.snake.getBody());
        this.score = 0;
        this.state = GameState.PLAYING;
        this.lastMoveTime = performance.now();
        this.gameLoop();
    }
    
    /**
     * 游戏主循环
     */
    gameLoop(currentTime = performance.now()) {
        if (this.state !== GameState.PLAYING) {
            return;
        }
        
        this.animationId = requestAnimationFrame(this.gameLoop);
        
        // 控制移动速度
        if (currentTime - this.lastMoveTime < CONFIG.MOVE_INTERVAL) {
            return;
        }
        this.lastMoveTime = currentTime;
        
        // 更新蛇的位置
        const moveResult = this.snake.move();
        
        // 检查是否撞墙或撞到自己
        if (!moveResult.success) {
            this.gameOver();
            return;
        }
        
        // 检查是否吃到食物
        const head = this.snake.getHead();
        const foodPos = this.food.getPosition();
        
        if (head.x === foodPos.x && head.y === foodPos.y) {
            this.snake.grow();
            this.snake.grow();
            const body = this.snake.getBody();
            body.push({ ...body[body.length - 1] });
            this.score += 1;
            this.food.generate(this.snake.getBody());
        }
        
        // 渲染画面
        this.render();
    }
    
    /**
     * 渲染游戏画面
     */
    render() {
        this.renderer.clear();
        this.renderer.renderFood(this.food.getPosition());
        this.renderer.renderSnake(this.snake.getBody());
        this.renderer.renderScore(this.score);
    }
    
    /**
     * 游戏结束
     */
    gameOver() {
        this.state = GameState.GAME_OVER;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        this.renderer.renderGameOver(this.score);
    }
    
    /**
     * 销毁游戏实例，清理资源
     */
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.inputHandler.destroy();
    }
}
