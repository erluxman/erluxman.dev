---
title: Kotlin Data Class - My Love at First Sight with Kotlin
date: 2017-04-11
description: It has something to do with security.
cover: kotlin
---

Do you remember the **POJO** (Plain Old Java Object) classes in Java? They had member variables, getters, setters, overridden toString(),hashCode() and copy() etc. methods.

Well Kotlin `data class` does it all for you for free. We won't even have to use some cleaver IDE shortcuts. All you have to do is type data before the keyword class.

```kotlin
data class Men(val name: String,val age: Int? = null)
```

Not Only that, You can also use most of the java variable annotations if not all. If you use `GSON` from google, the following class will act exactly like a **GSON POJO** class. Is not that awesome?

![The editor lists what a data class gives you: age, name, copy, equals, hashCode, toString and more](../media/kotlin-complete.webp)

which could take no less than 50 lines of code in Java for the complete `POJO` setup.

```java
    @Override
    public String toString() {
        return "Man{" +
                "name='" + name + '\'' +
                ", age=" + age +
                '}';
    }

}
```

Not Only that, You can also use most of the java variable annotations if not all. If you use `GSON` from google, the following class will act exactly like a GSON POJO class. Is not that awesome?

```kotlin
data class Men(@NotNull @SerializedName("name") val name: String,
               @Nullable @SerializedName("age") val age: Int? = null)
```

Not exactly a data class feature but when we use it with some cool kotlin features like `lambda` to find the oldest and youngest, it looks even cooler like this :

```kotlin
fun main(args: Array<String>) {
    val men = listOf(
            Men("Hadi Hariri",42),
            Men("Jake Wharton",32),
            Men("Dan Lew",29),
            Men("Dan Kim",30)
            )
    val oldest = men.maxBy {it.age?:0 } //If age is null age=0 for comparision
    val youngest = men.minBy {it.age?:0 } //If age is null age=0 for comparision
    println("Oldest :"+ oldest)
    print("Youngest :"+ youngest)

}
```

And the Output looks Something like this :

```
Oldest :Men(name=Hadi Hariri, age=42)
Youngest :Men(name=Dan Lew, age=29)
```

## That is all for this time. Thanks for following through
