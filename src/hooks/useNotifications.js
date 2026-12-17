import { useEffect,useRef } from "react";

export const useNotifications =(todos,now,enabled)=>{
    const sentref =useRef({
        noon:false,
        evening:false
    });

    useEffect(()=>{
        if(!enabled){
            sentref.current.evening=false;
            sentref.current.noon=false;
            return;
        }
        if (!("Notification" in window)) return ;
        if(Notification.permission!=="granted") return;

        const hours =now.getHours();
        const minutes =now.getMinutes();

        const pendingTodos=todos.filter((t)=>!t.completed && new Date(t.dueAt)>=now)

        const isTime =(h,m)=> hours ===h && minutes>=m && minutes<m+2;

        if (isTime(12,0) && !sentref.current.noon){
            if (pendingTodos.length>0){
                sendNotification(
                    "⏰ Half Day Update",
                    `You have ${pendingTodos.length} pending tasks remaining today`
                )
            }
            sentref.current.noon=true;
        }
        if (isTime(18,0) && !sentref.current.evening){
            if(pendingTodos.length>0){
                sendNotification(
                    "🌆 Evening Reminder",
                    `Still ${pendingTodos.length} tasks left. Wrap them up!`
                );
            }
            sentref.current.evening=true;
        }
        if (hours===0 && minutes ===0){
            sentref.current.noon=false;
            sentref.current.evening=false;
        }
    },[todos,now,enabled]);
};
const sendNotification=(title,body)=>{
    new Notification(title,{body});
};