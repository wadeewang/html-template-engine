import { ECSSStyleType } from "src/constants";
import { getConfig } from "./global";

/**
 * html 模版拼接
 */
export function html(literals: TemplateStringsArray, ...placeholders: any[]): string {
    // 合并模板字符串的静态部分和插入的变量部分
    let result = literals[0];
    placeholders.forEach((placeholder, i) => {
      if (result.match(/css=$/) && getConfig('cssStyleType') === ECSSStyleType.INTERNAL) {
        result = result.replace(/css=$/, `class="${placeholder.classname}"`) + literals[i + 1];
      } else if (result.match(/css=$/) && getConfig('cssStyleType') === ECSSStyleType.INLINE) {
        result = result.replace(/css=$/, `style="${placeholder.styleContent}"`) + literals[i + 1];
      } else {
        result += placeholder + literals[i + 1];
      }
  
      // 合并重复的 style 属性
      result = mergeSameAttribute(result, 'class', ' ');
      // 合并重复的 class 属性
      result = mergeSameAttribute(result, 'style', ';');
  
      return result;
    });
  
    // 去除多余的换行和空格缩进
    result = result.replace(/\s*\n\s*/g, '');
  
    return result;
  }


/**
 * 合并 html 字符串中相同的属性信息
 * example：
 * <span style="margin: 10px;" style="font-size: 20px;">
 * merge 后
 * <span style="margin: 10px;font-size: 20px;">
 */
export function mergeSameAttribute(content:string,attribute:string,separator:string){
    return content.replace(/<[^>]*>/g,(match) => {
        const reg = new RegExp(`${attribute}="[^"]*"`,'g')
        const attrs  = match.match(reg)
        if(attrs && attrs.length > 1){
            const length = attribute.length + 2
            let mergeAttribute = attrs.reduce((prev,curr,index)=>{
                const needSeparator = !prev.endsWith(separator) && index !== 0;
                return `${prev}${needSeparator ? separator : ''}}${curr.slice(length,-1)}`
            },`${attribute}="`)
            mergeAttribute += '"'
            return match
            .replace(reg,'')
            .replace(/(<\S+)/,`$1 ${mergeAttribute}`)
            .replace(/\s+/g, ' ')
        }

        return match
    })
}



