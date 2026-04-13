/**
 * InputHandler.js - 输入处理模块
 *
 * 职责：
 * - 监听键盘事件
 * - 过滤有效按键
 * - 通知订阅者按键事件
 * - 防止默认行为（如方向键滚动页面）
 */

// 有效的游戏按键
const VALID_KEYS = [
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    ' '  // 空格键
];

export class InputHandler {
    constructor() {
        this.subscribers = [];
        this.handleKeyDown = this.handleKeyDown.bind(this);

        // 绑定键盘事件
        this.attachEventListener();
    }

    /**
     * 绑定键盘事件监听
     */
    attachEventListener() {
        // 使用 capture 阶段捕获事件，确保优先处理
        document.addEventListener('keydown', this.handleKeyDown, { capture: true });
    }

    /**
     * 处理键盘按下事件
     */
    handleKeyDown(event) {
        // 检查是否为有效按键
        if (!VALID_KEYS.includes(event.key)) {
            return;
        }

        // 阻止默认行为（防止方向键滚动页面）
        event.preventDefault();
        event.stopPropagation();

        // 通知所有订阅者
        this.notifySubscribers(event.key);
    }

    /**
     * 订阅按键事件
     * @param {Function} callback - 回调函数，接收按键值
     */
    subscribe(callback) {
        if (typeof callback === 'function' && !this.subscribers.includes(callback)) {
            this.subscribers.push(callback);
        }
    }

    /**
     * 取消订阅
     * @param {Function} callback - 要取消的回调函数
     */
    unsubscribe(callback) {
        const index = this.subscribers.indexOf(callback);
        if (index !== -1) {
            this.subscribers.splice(index, 1);
        }
    }

    /**
     * 通知所有订阅者
     */
    notifySubscribers(key) {
        this.subscribers.forEach(callback => {
            try {
                callback(key);
            } catch (error) {
                console.error('InputHandler: 回调执行错误', error);
            }
        });
    }

    /**
     * 销毁实例，清理事件监听
     */
    destroy() {
        document.removeEventListener('keydown', this.handleKeyDown, { capture: true });
        this.subscribers = [];
    }

    /**
     * 获取所有有效按键（用于调试或文档）
     */
    static getValidKeys() {
        return [...VALID_KEYS];
    }
}
